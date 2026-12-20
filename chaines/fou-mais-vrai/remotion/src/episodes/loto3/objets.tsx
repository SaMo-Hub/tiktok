import React, { useMemo } from 'react';
import * as THREE from 'three';
import { place, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';

// Objets de l'épisode 10 (vendeurs de loterie de l'Ontario). Unités : mètres.

const cache = new Map<string, THREE.CanvasTexture>();
const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};

// Maillage répété dont les positions sont posées dès sa création (pas dans un effet) : avec l'Instanced
// commun, la 1re image d'un plan pouvait sortir sans les instances (champ de tickets vide au rendu).
export const InstancedSync: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, mat, mats, shadow = false }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mat, mats.length);
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.castShadow = shadow; m.receiveShadow = shadow; m.frustumCulled = false;
    return m;
  }, [geo, mat, mats, shadow]);
  return <primitive object={mesh} />;
};

// ---- Ticket de loto : bandeau coloré, six numéros, code-barres ; signature en option (0 → 1 : tracé)
export const ticketTex = (sign = 0, color = '#E8B83A') => canvasTex(`ticket-${color}-${Math.round(sign * 10)}`, 512, 256, (g) => {
  g.fillStyle = '#FBF7EC'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = color; g.fillRect(0, 0, 512, 64);
  g.fillStyle = '#1a1a1a'; g.font = '900 44px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('LOTO 6/49', 256, 34);
  g.font = '900 40px Nunito, sans-serif';
  [7, 14, 19, 23, 31, 42].forEach((n, i) => {
    const x = 50 + i * 82;
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.beginPath(); g.arc(x, 112, 30, 0, Math.PI * 2); g.stroke();
    g.fillText(String(n), x, 114);
  });
  for (let i = 0; i < 60; i++) { g.fillStyle = '#1a1a1a'; g.fillRect(40 + i * 4.5, 160, i % 3 === 0 ? 3 : 1.5, 40); }
  g.font = '700 22px Nunito, sans-serif'; g.fillStyle = '#5a5048'; g.textAlign = 'left';
  g.fillText('SIGNATURE :', 330, 172);
  g.strokeStyle = '#8a8070'; g.lineWidth = 2; g.beginPath(); g.moveTo(330, 226); g.lineTo(492, 226); g.stroke();
  if (sign > 0) {
    // signature manuscrite qui se trace de gauche à droite
    g.strokeStyle = '#1E3A8A'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
    const n = Math.floor(60 * sign);
    for (let i = 0; i <= n; i++) {
      const t = i / 60;
      const x = 336 + t * 150, y = 212 - Math.sin(t * 22) * 12 - Math.sin(t * 7) * 6;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
});
export const Ticket: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; sign?: number; color?: string; glow?: number }> = ({ at, rot = [0, 0, 0], s = 1, sign = 0, color = '#E8B83A', glow = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: ticketTex(sign, color), roughness: 0.8, side: THREE.DoubleSide, emissive: glow > 0 ? '#ffd860' : '#000000', emissiveIntensity: glow }), [sign, color, glow]);
  return <mesh position={at} rotation={rot} scale={s} material={mat} castShadow><planeGeometry args={[0.16, 0.08]} /></mesh>;
};

// ---- Terminal de loterie : socle gris, écran incliné (texte), fente à tickets.
// `screen` : texte de l'écran ; `win` : clignote en jaune. Tourné vers +z par défaut (vers le client) ; ry = π vers la caisse.
export type Ecran = 'veille' | 'gagnant' | 'gratuit' | 'perdu';
const ECRANS: Record<Ecran, { bg: string; lines: { text: string; size: number; y: number; color: string }[] }> = {
  veille: { bg: '#123a6a', lines: [{ text: 'LOTO', size: 120, y: 120, color: '#F5D33A' }, { text: 'insérez le ticket', size: 46, y: 230, color: '#cfe0ff' }] },
  gagnant: { bg: '#1a5a2a', lines: [{ text: 'GAGNANT !', size: 96, y: 90, color: '#F5D33A' }, { text: '250 000 $', size: 110, y: 210, color: '#ffffff' }] },
  gratuit: { bg: '#123a6a', lines: [{ text: 'TICKET', size: 90, y: 100, color: '#ffffff' }, { text: 'GRATUIT', size: 90, y: 210, color: '#F5D33A' }] },
  perdu: { bg: '#3a3a44', lines: [{ text: 'AUCUN GAIN', size: 84, y: 150, color: '#e8e4da' }] },
};
// clignotement : l'écran passe en négatif (fond jaune, texte noir) au lieu de s'éteindre
export const ecranTex = (e: Ecran, on = true) => textTex(`ecran-${e}-${on}`, 512, 300, on ? ECRANS[e].bg : '#F5D33A', on ? ECRANS[e].lines : ECRANS[e].lines.map((l) => ({ ...l, color: '#1a1a1a' })));
export const Terminal: React.FC<{ at: V3; ry?: number; screen?: Ecran; blink?: boolean; frame?: number; s?: number }> = ({ at, ry = 0, screen = 'veille', blink = false, frame = 0, s = 1 }) => {
  const on = !blink || Math.floor(frame / 6) % 2 === 0;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: ecranTex(screen, on), emissive: '#ffffff', emissiveMap: ecranTex(screen, on), emissiveIntensity: 0.9, roughness: 0.3 }), [screen, on]);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.06, 0]} castShadow><boxGeometry args={[0.36, 0.12, 0.3]} /><meshStandardMaterial color="#3a3e46" roughness={0.5} /></mesh>
      <mesh position={[0, 0.125, 0.02]}><boxGeometry args={[0.2, 0.012, 0.06]} /><meshStandardMaterial color="#111" /></mesh>
      <group position={[0, 0.22, -0.08]} rotation={[-0.35, 0, 0]}>
        <mesh castShadow><boxGeometry args={[0.36, 0.24, 0.04]} /><meshStandardMaterial color="#2a2e36" roughness={0.5} /></mesh>
        <mesh position={[0, 0, 0.021]} material={mat}><planeGeometry args={[0.32, 0.19]} /></mesh>
      </group>
      {screen === 'gagnant' && on && <pointLight position={[0, 0.3, 0.2]} intensity={1.2} distance={1.2} decay={2} color="#ffe060" />}
    </group>
  );
};

// ---- Vérificateur libre-service (borne) : colonne et écran tourné vers le client
export const Verificateur: React.FC<{ at: V3; ry?: number; screen?: Ecran }> = ({ at, ry = 0, screen = 'veille' }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: ecranTex(screen), emissive: '#ffffff', emissiveMap: ecranTex(screen), emissiveIntensity: 0.9 }), [screen]);
  const tag = useMemo(() => new THREE.MeshStandardMaterial({ map: textTex('verif-tag', 512, 128, '#F5D33A', [{ text: 'VÉRIFIEZ ICI', size: 70, y: 66, color: '#1a1a1a' }]) }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.2, 0]} castShadow><boxGeometry args={[0.22, 0.4, 0.16]} /><meshStandardMaterial color="#1E5AA8" roughness={0.4} /></mesh>
      <mesh position={[0, 0.3, 0.081]} material={mat}><planeGeometry args={[0.18, 0.11]} /></mesh>
      <mesh position={[0, 0.44, 0]} material={tag}><boxGeometry args={[0.24, 0.07, 0.02]} /></mesh>
    </group>
  );
};

// ---- Chèque géant (métaphore du gros lot)
export const Cheque: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; montant?: string }> = ({ at, rot = [0, 0, 0], s = 1, montant = '250 000 $' }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    map: textTex(`cheque-${montant}`, 1024, 460, '#F4F1EA', [
      { text: 'LOTERIE DE L\'ONTARIO', size: 46, y: 60, color: '#1E5AA8' },
      { text: 'Payez à : la caissière', size: 44, y: 150, color: '#3a3a3a', weight: 700 },
      { text: montant, size: 150, y: 300, color: '#1a7a3a' },
      { text: '— — — — — — — —', size: 40, y: 410, color: '#8a8070', weight: 400 },
    ], '#1E5AA8'), roughness: 0.7,
  }), [montant]);
  return <mesh position={at} rotation={rot} scale={s} material={mat} castShadow><boxGeometry args={[1.1, 0.5, 0.02]} /></mesh>;
};

// ---- Feuille posée (document, listing, lettre)
export const Feuille: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; titre: string; sous?: string; tampon?: string; lignes?: number }> = ({ at, rot = [-Math.PI / 2, 0, 0], s = 1, titre, sous, tampon, lignes = 7 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    map: canvasTex(`feuille-${titre}-${sous}-${tampon}-${lignes}`, 512, 700, (g) => {
      g.fillStyle = '#FAF8F2'; g.fillRect(0, 0, 512, 700);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a1a1a';
      titre.split('\n').forEach((t, i) => { g.font = '900 52px Nunito, sans-serif'; g.fillText(t, 256, 80 + i * 60); });
      if (sous) { g.font = '800 34px Nunito, sans-serif'; g.fillStyle = '#B0322A'; g.fillText(sous, 256, 80 + titre.split('\n').length * 60 + 10); }
      g.fillStyle = '#9a9488';
      const r = rand(titre.length * 7 + lignes);
      for (let i = 0; i < lignes; i++) g.fillRect(50, 290 + i * 46, 300 + r() * 110, 12);
      if (tampon) {
        g.save(); g.translate(256, 560); g.rotate(-0.2);
        g.strokeStyle = '#C0302A'; g.lineWidth = 8; g.strokeRect(-200, -50, 400, 100);
        g.fillStyle = '#C0302A'; g.font = '900 54px Nunito, sans-serif'; g.fillText(tampon, 0, 4);
        g.restore();
      }
    }), roughness: 0.9, side: THREE.DoubleSide,
  }), [titre, sous, tampon, lignes]);
  return <mesh position={at} rotation={rot} scale={s} material={mat} castShadow><planeGeometry args={[0.21, 0.29]} /></mesh>;
};

// ---- Carton de déménagement (patron renvoyé)
export const Carton: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.15, 0]} castShadow><boxGeometry args={[0.5, 0.3, 0.36]} /><meshStandardMaterial color="#B8925A" roughness={0.9} /></mesh>
    <mesh position={[-0.1, 0.36, 0]} rotation={[0, 0, 0.2]} castShadow><boxGeometry args={[0.04, 0.2, 0.15]} /><meshStandardMaterial color="#C9A048" metalness={0.5} roughness={0.3} /></mesh>
    <mesh position={[0.12, 0.34, 0.02]} rotation={[0.1, 0, -0.15]}><cylinderGeometry args={[0.05, 0.08, 0.2, 12]} /><meshStandardMaterial color="#3a7a3a" /></mesh>
    <mesh position={[0.12, 0.48, 0.02]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#4a9a4a" roughness={0.9} /></mesh>
  </group>
);

// ---- Dé (le hasard)
export const De: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const mats = useMemo(() => [1, 6, 2, 5, 3, 4].map((n) => new THREE.MeshStandardMaterial({
    map: canvasTex(`de-${n}`, 128, 128, (g) => {
      g.fillStyle = '#F4F1EA'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#B0322A';
      const P: Record<number, [number, number][]> = { 1: [[64, 64]], 2: [[34, 34], [94, 94]], 3: [[30, 30], [64, 64], [98, 98]], 4: [[34, 34], [94, 34], [34, 94], [94, 94]], 5: [[30, 30], [98, 30], [64, 64], [30, 98], [98, 98]], 6: [[34, 28], [94, 28], [34, 64], [94, 64], [34, 100], [94, 100]] };
      for (const [x, y] of P[n]) { g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill(); }
    }), roughness: 0.3,
  })), []);
  return <mesh position={at} rotation={rot} scale={s} material={mats} castShadow><boxGeometry args={[0.1, 0.1, 0.1]} /></mesh>;
};

// ---- Ruban de papier : « 1 chance sur 1 suivi de 48 zéros »
export const RUBAN_L = 9;
export const rubanTex = () => canvasTex('ruban48', 4096, 256, (g) => {
  g.fillStyle = '#FBF7EC'; g.fillRect(0, 0, 4096, 256);
  g.fillStyle = '#e8dcc0'; for (let x = 0; x < 4096; x += 64) g.fillRect(x, 0, 2, 256);
  g.textBaseline = 'middle'; g.textAlign = 'left';
  g.font = '900 120px Nunito, sans-serif';
  g.fillStyle = '#B0322A'; g.fillText('1 sur 1', 40, 132);
  g.fillStyle = '#1a1a1a';
  const z = Array.from({ length: 16 }, () => '000').join(' ');
  g.font = '900 150px Nunito, sans-serif';
  const w0 = 470;
  g.fillText(z, w0, 136);
});
export const Ruban: React.FC<{ at: V3; len: number; ry?: number }> = ({ at, len, ry = 0 }) => {
  const t = useMemo(() => { const x = rubanTex().clone(); x.needsUpdate = true; return x; }, []);
  const l = Math.max(0.01, len);
  t.repeat.set(l / RUBAN_L, 1);
  t.offset.set(0, 0);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[l / 2, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[l, 0.56]} />
        <meshStandardMaterial map={t} roughness={0.9} />
      </mesh>
      {/* rouleau au bout */}
      <mesh position={[l, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.56, 24]} /><meshStandardMaterial color="#F4EEDC" roughness={0.9} /></mesh>
    </group>
  );
};

// ---- Champ de tickets (5 700 gros lots, dont ~200 en rouge) en un seul appel de dessin par couleur
export const CHAMP = { cols: 95, rows: 60, dx: 0.21, dz: 0.13 };
export const ChampTickets: React.FC<{ rouge?: number; lift?: number; frame?: number }> = ({ rouge = 0, lift = 0, frame = 0 }) => {
  const { gold, red } = useMemo(() => {
    const r = rand(42);
    const gold: THREE.Matrix4[] = [], red: THREE.Matrix4[] = [];
    const redSet = new Set<number>();
    while (redSet.size < 200) redSet.add(Math.floor(r() * CHAMP.cols * CHAMP.rows));
    for (let j = 0; j < CHAMP.rows; j++) for (let i = 0; i < CHAMP.cols; i++) {
      const k = j * CHAMP.cols + i;
      const x = (i - CHAMP.cols / 2) * CHAMP.dx, z = -j * CHAMP.dz;
      (redSet.has(k) ? red : gold).push(place(x, 0.012, z, (r() - 0.5) * 0.3));
    }
    return { gold, red };
  }, []);
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(0.16, 0.08); g.rotateX(-Math.PI / 2); return g; }, []);
  const mGold = useMemo(() => new THREE.MeshStandardMaterial({ map: ticketTex(0), roughness: 0.6, emissive: '#ffcc40', emissiveIntensity: 0.12 }), []);
  const mRed = useMemo(() => new THREE.MeshStandardMaterial({ map: ticketTex(0, '#D8342A'), roughness: 0.5, emissive: '#ff3020', emissiveIntensity: 0 }), []);
  mRed.emissiveIntensity = rouge * (0.6 + Math.sin(frame / 4) * 0.25);
  mRed.map = rouge > 0 ? ticketTex(0, '#D8342A') : ticketTex(0);
  return (
    <group>
      <InstancedSync geo={geo} mat={mGold} mats={gold} />
      <group position={[0, lift * 0.25, 0]}><InstancedSync geo={geo} mat={mRed} mats={red} /></group>
    </group>
  );
};

// ---- Pile de tickets (colonne du graphique) : hauteur en mètres, bandes colorées
export const Pile: React.FC<{ at: V3; h: number; color: string; w?: number }> = ({ at, h, color, w = 0.9 }) => {
  const tex = useMemo(() => {
    const t = canvasTex(`pile-${color}`, 64, 256, (g) => {
      for (let y = 0; y < 256; y += 8) { g.fillStyle = y % 16 ? '#FBF7EC' : color; g.fillRect(0, y, 64, 8); }
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 0, 4, 256);
    }).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return t;
  }, [color]);
  const hh = Math.max(0.001, h);
  tex.repeat.set(1, hh / 0.5);
  return (
    <group position={at}>
      <mesh position={[0, hh / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, hh, w * 0.55]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
      <mesh position={[0, hh + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, w * 0.55]} /><meshStandardMaterial map={ticketTex(0, color)} roughness={0.7} /></mesh>
    </group>
  );
};

// ---- Grand chiffre dessiné dans la scène (pas de texte HTML par-dessus : il clignotait au rendu vidéo)
export const bigTex = (text: string, color: string, sub?: string) => canvasTex(`big-${text}-${color}-${sub}`, 1024, sub ? 400 : 300, (g) => {
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 200px Nunito, sans-serif';
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillText(text, 512, 166);
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 34; g.strokeText(text, 512, 150);
  g.fillStyle = color; g.fillText(text, 512, 150);
  if (sub) {
    g.font = '900 86px Nunito, sans-serif';
    g.lineWidth = 20; g.strokeText(sub, 512, 320);
    g.fillStyle = '#F4F1EA'; g.fillText(sub, 512, 320);
  }
});
export const Big: React.FC<{ at: V3; text: string; color: string; sub?: string; s?: number; ry?: number }> = ({ at, text, color, sub, s = 1, ry = 0 }) => (
  <mesh position={at} rotation={[0, ry, 0]} scale={[s, s, 1]} renderOrder={3}>
    <planeGeometry args={[1.6, sub ? 0.625 : 0.47]} />
    <meshBasicMaterial map={bigTex(text, color, sub)} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);

// ---- Télévision (années 2000, tube) : écran en texture
export const Tele: React.FC<{ at: V3; ry?: number; s?: number; titre?: string; frame?: number }> = ({ at, ry = 0, s = 1, titre, frame = 0 }) => {
  const neutre = !titre;
  const scr = useMemo(() => textTex(`tele-${titre ?? 'hockey'}`, 512, 384, neutre ? '#2a5a3a' : '#1a2a5a', [
    { text: neutre ? 'SPORTS' : 'ÉDITION SPÉCIALE', size: 44, y: 60, color: '#F5D33A' },
    ...(titre ?? 'HOCKEY\nCE SOIR').split('\n').map((t, i) => ({ text: t, size: 70, y: 170 + i * 80, color: '#ffffff' })),
    { text: '● EN DIRECT', size: 36, y: 340, color: '#ff5a4a' },
  ]), [titre, neutre]);
  const flick = 0.8 + Math.sin(frame * 1.7) * 0.05;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh castShadow><boxGeometry args={[0.62, 0.5, 0.45]} /><meshStandardMaterial color="#2a2a2e" roughness={0.5} /></mesh>
      <mesh position={[0, 0.02, 0.226]}><planeGeometry args={[0.5, 0.375]} /><meshStandardMaterial map={scr} emissive="#ffffff" emissiveMap={scr} emissiveIntensity={flick} /></mesh>
      <pointLight position={[0, 0, 0.6]} intensity={1.5} distance={3} decay={2} color="#8ab0ff" />
    </group>
  );
};

// ---- Stylo (signature)
export const Stylo: React.FC<{ at: V3; rot?: [number, number, number] }> = ({ at, rot = [0, 0, 0] }) => (
  <group position={at} rotation={rot}>
    <mesh position={[0, 0.07, 0]} castShadow><cylinderGeometry args={[0.008, 0.008, 0.13, 12]} /><meshStandardMaterial color="#1E3A8A" roughness={0.3} /></mesh>
    <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.008, 0.02, 12]} /><meshStandardMaterial color="#C9A048" metalness={0.6} roughness={0.3} /></mesh>
  </group>
);
