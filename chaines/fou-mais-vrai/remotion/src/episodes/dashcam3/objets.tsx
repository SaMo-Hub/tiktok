import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { NOINK } from '../../lib/ink';
import { canvasTex } from '../hasard3/Decors';
import { std } from '../gage3/Decors';

// Objets de l'épisode 36 (les caméras de tableau de bord russes).
// Lada : berline carrée des années 1980, origine au sol au centre, AVANT VERS -z, droite du conducteur = +x.
//   Capot : dessus à CAPOT_Y entre z = -2,05 et -0,9. Conducteur à gauche (x = -0,37) : marionnette debout enfoncée,
//   pieds à CONDUCTEUR[1]. Caméra subjective : POV (œil du conducteur), regard vers -z. Dashcam sous le rétroviseur en DASHCAM.
//   `police` : livrée blanche à bande bleue « ДПС » et rampe de gyrophares ; `neige` : toit enneigé ; `roues` : distance parcourue.

export const CAPOT_Y = 0.92;
export const CONDUCTEUR: V3 = [-0.37, -0.22, 0.1];
export const POV: V3 = [-0.37, 1.24, 0.34];
export const DASHCAM: V3 = [0.02, 1.3, -0.44];
const noink = (o: THREE.Object3D) => o.layers.set(NOINK);

const plaqueTex = (txt: string) => textTex(`dash-plaque-auto-${txt}`, 512, 112, '#F4F4F0', [{ text: txt, size: 78, y: 62, color: '#1A1A1A', weight: 900 }], '#1A1A1A');

const Roue: React.FC<{ at: V3; dist: number }> = ({ at, dist }) => (
  <group position={at} rotation={[-dist / 0.3, 0, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.3, 0.3, 0.2, 18]} /><meshStandardMaterial color="#1E1E22" roughness={0.9} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.101, 0, 0]} rotation={[0, k * Math.PI / 2, 0]}><circleGeometry args={[0.17, 14]} /><meshStandardMaterial color="#B8BCC4" metalness={0.6} roughness={0.35} /></mesh>)}
    <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.21, 0.04, 0.04]} /><meshStandardMaterial color="#888" /></mesh>
  </group>
);

// segment entre deux points (montants de pare-brise)
const Barre: React.FC<{ a: V3; b: V3; r?: number; mat: THREE.Material }> = ({ a, b, r = 0.045, mat }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va); const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={va.clone().add(vb).multiplyScalar(0.5)} quaternion={q} material={mat} castShadow><boxGeometry args={[r * 2, L, r * 2.4]} /></mesh>;
};

export const Dashcam: React.FC<{ at?: V3; s?: number; rec?: boolean; f?: number }> = ({ at = DASHCAM, s = 1, rec = true, f = 0 }) => {
  const on = rec && Math.floor(f / 15) % 2 === 0;
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 0.06, 0.02]} material={std('#2A2A30', 0.5)}><cylinderGeometry args={[0.008, 0.008, 0.08, 6]} /></mesh>
      <mesh material={std('#1A1A20', 0.4, 0.3)} castShadow><boxGeometry args={[0.1, 0.055, 0.035]} /></mesh>
      {/* objectif vers l'avant (-z) */}
      <mesh position={[0.02, 0, -0.02]} rotation={[Math.PI / 2, 0, 0]} material={std('#0A0A10', 0.2, 0.6)}><cylinderGeometry args={[0.017, 0.019, 0.02, 16]} /></mesh>
      <mesh position={[0.02, 0, -0.031]}><circleGeometry args={[0.011, 16]} /><meshStandardMaterial color="#3050A0" metalness={0.8} roughness={0.1} /></mesh>
      {/* écran et voyant REC côté conducteur (+z) */}
      <mesh position={[-0.008, 0, 0.0181]}><planeGeometry args={[0.07, 0.04]} /><meshStandardMaterial color="#10202a" emissive="#6AA8E0" emissiveIntensity={0.6} /></mesh>
      <mesh position={[0.042, 0.018, 0.0182]} onUpdate={noink}><circleGeometry args={[0.005, 10]} /><meshStandardMaterial color={on ? '#FF2020' : '#401010'} emissive={on ? '#FF2020' : '#000'} emissiveIntensity={on ? 3 : 0} /></mesh>
    </group>
  );
};

export const Lada: React.FC<{ at: V3; ry?: number; couleur?: string; police?: boolean; neige?: boolean; dist?: number; plaque?: string; interieur?: boolean; f?: number; gyro?: boolean; dashcam?: boolean; secousse?: number }> = ({ at, ry = 0, couleur = '#D8CCA8', police = false, neige = false, dist = 0, plaque = 'О 274 ВС 74', interieur = true, f = 0, gyro = false, dashcam = true, secousse = 0 }) => {
  const c = police ? '#EEF0F2' : couleur;
  const mats = useMemo(() => ({
    caisse: new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.25 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#C8CCD4', roughness: 0.25, metalness: 0.8 }),
    noir: new THREE.MeshStandardMaterial({ color: '#1E1E22', roughness: 0.7 }),
    verre: new THREE.MeshStandardMaterial({ color: '#9AB8D0', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }),
    vitreCote: new THREE.MeshStandardMaterial({ color: '#7A98B4', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }),
    tableau: new THREE.MeshStandardMaterial({ color: '#2A2A30', roughness: 0.85 }),
    siege: new THREE.MeshStandardMaterial({ color: '#6A3A2A', roughness: 0.95 }),
    phare: new THREE.MeshStandardMaterial({ color: '#F8F4E0', emissive: '#FFF4D0', emissiveIntensity: 0.5 }),
    feu: new THREE.MeshStandardMaterial({ color: '#C02020', emissive: '#A01010', emissiveIntensity: 0.4 }),
    neige: new THREE.MeshStandardMaterial({ color: '#F4F8FC', roughness: 1 }),
    bande: new THREE.MeshStandardMaterial({ color: '#1E4AA8', roughness: 0.5 }),
  }), [c]);
  const plaqueM = useMemo(() => new THREE.MeshStandardMaterial({ map: plaqueTex(plaque), roughness: 0.6 }), [plaque]);
  const dps = useMemo(() => police ? new THREE.MeshStandardMaterial({ map: textTex('dash-dps', 512, 160, '#1E4AA8', [{ text: 'ДПС', size: 120, y: 84, color: '#F4F4F0', weight: 900 }]), roughness: 0.5 }) : null, [police]);
  const bleu = gyro && Math.floor(f / 5) % 2 === 0;
  const sec = secousse ? Math.sin(f * 2.3) * 0.012 * secousse : 0;
  const W = 0.81; // demi-largeur
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <group position={[0, sec, 0]}>
        {/* caisse basse */}
        <mesh position={[0, 0.62, 0]} material={mats.caisse} castShadow receiveShadow><boxGeometry args={[W * 2, 0.6, 4.1]} /></mesh>
        {/* pare-chocs chromés */}
        {[-2.08, 2.08].map((z) => <mesh key={z} position={[0, 0.42, z]} material={mats.chrome}><boxGeometry args={[W * 2 + 0.06, 0.12, 0.1]} /></mesh>)}
        {/* calandre et phares carrés */}
        <mesh position={[0, 0.7, -2.052]} material={mats.noir}><planeGeometry args={[0.7, 0.2]} /></mesh>
        {[-1, 1].map((k) => <mesh key={k} position={[k * 0.58, 0.7, -2.053]} rotation={[0, Math.PI, 0]} material={mats.phare}><planeGeometry args={[0.3, 0.2]} /></mesh>)}
        {[-1, 1].map((k) => <mesh key={`f${k}`} position={[k * 0.6, 0.72, 2.053]} material={mats.feu}><planeGeometry args={[0.32, 0.16]} /></mesh>)}
        {/* plaques */}
        <mesh position={[0, 0.5, -2.06]} rotation={[0, Math.PI, 0]} material={plaqueM}><planeGeometry args={[0.52, 0.114]} /></mesh>
        <mesh position={[0, 0.5, 2.06]} material={plaqueM}><planeGeometry args={[0.52, 0.114]} /></mesh>
        {/* bande de police */}
        {police && [-1, 1].map((k) => (
          <group key={k}>
            <mesh position={[k * (W + 0.003), 0.66, 0]} rotation={[0, k * Math.PI / 2, 0]} material={mats.bande}><planeGeometry args={[4.0, 0.16]} /></mesh>
            <mesh position={[k * (W + 0.004), 0.66, 0.3]} rotation={[0, k * Math.PI / 2, 0]} material={dps!}><planeGeometry args={[0.9, 0.28]} /></mesh>
          </group>
        ))}
        {/* habitacle : montants, toit, vitres */}
        <Barre a={[-W + 0.05, 0.92, -0.85]} b={[-W + 0.1, 1.42, -0.32]} mat={mats.caisse} />
        <Barre a={[W - 0.05, 0.92, -0.85]} b={[W - 0.1, 1.42, -0.32]} mat={mats.caisse} />
        <Barre a={[-W + 0.1, 1.42, 0.78]} b={[-W + 0.05, 0.92, 1.15]} mat={mats.caisse} />
        <Barre a={[W - 0.1, 1.42, 0.78]} b={[W - 0.05, 0.92, 1.15]} mat={mats.caisse} />
        {[-1, 1].map((k) => <Barre key={k} a={[k * (W - 0.07), 0.93, 0.2]} b={[k * (W - 0.1), 1.42, 0.2]} r={0.03} mat={mats.caisse} />)}
        <mesh position={[0, 1.44, 0.23]} material={mats.caisse} castShadow><boxGeometry args={[W * 2 - 0.16, 0.05, 1.14]} /></mesh>
        {neige && <mesh position={[0, 1.5, 0.23]} material={mats.neige} scale={[1, 0.25, 1]}><boxGeometry args={[W * 2 - 0.2, 0.4, 1.1]} /></mesh>}
        {/* pare-brise et lunette arrière (verre très léger) */}
        <mesh position={[0, 1.17, -0.585]} rotation={[0.8, 0, 0]} material={mats.verre}><planeGeometry args={[W * 2 - 0.18, 0.72]} /></mesh>
        <mesh position={[0, 1.17, 0.965]} rotation={[-0.92, 0, 0]} material={mats.vitreCote}><planeGeometry args={[W * 2 - 0.18, 0.6]} /></mesh>
        {[-1, 1].map((k) => <mesh key={k} position={[k * (W - 0.085), 1.17, 0.2]} rotation={[0, Math.PI / 2, 0]} material={mats.vitreCote}><planeGeometry args={[1.5, 0.46]} /></mesh>)}
        {/* poignées, rétroviseurs extérieurs */}
        {[-1, 1].map((k) => <mesh key={`r${k}`} position={[k * (W + 0.1), 1.0, -0.75]} material={mats.noir}><boxGeometry args={[0.16, 0.1, 0.05]} /></mesh>)}
        {/* intérieur : tableau de bord, volant, sièges, rétroviseur, dashcam */}
        {interieur && (
          <group>
            <mesh position={[0, 0.9, -0.72]} material={mats.tableau}><boxGeometry args={[W * 2 - 0.12, 0.2, 0.32]} /></mesh>
            <mesh position={[0, 1.0, -0.82]} rotation={[0.5, 0, 0]} material={mats.tableau}><boxGeometry args={[W * 2 - 0.14, 0.03, 0.2]} /></mesh>
            {/* compteurs */}
            {[-0.48, -0.26].map((x) => <mesh key={x} position={[x, 0.96, -0.555]} rotation={[-0.3, 0, 0]}><circleGeometry args={[0.07, 20]} /><meshStandardMaterial color="#E8E4D8" emissive="#E8C890" emissiveIntensity={0.25} /></mesh>)}
            {/* volant */}
            <group position={[-0.37, 0.96, -0.4]} rotation={[-0.45, 0, 0]}>
              <mesh material={mats.noir}><torusGeometry args={[0.17, 0.02, 8, 28]} /></mesh>
              <mesh material={mats.noir}><boxGeometry args={[0.32, 0.03, 0.02]} /></mesh>
              <mesh material={mats.noir} position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.2, 8]} /></mesh>
            </group>
            {[-0.37, 0.37].map((x) => (
              <group key={x}>
                <mesh position={[x, 0.55, 0.45]} material={mats.siege}><boxGeometry args={[0.55, 0.15, 0.55]} /></mesh>
                <mesh position={[x, 0.95, 0.72]} rotation={[-0.15, 0, 0]} material={mats.siege}><boxGeometry args={[0.52, 0.75, 0.12]} /></mesh>
              </group>
            ))}
            <mesh position={[0.02, 1.38, -0.34]} material={mats.noir}><boxGeometry args={[0.17, 0.05, 0.02]} /></mesh>
            {dashcam && <Dashcam f={f} />}
          </group>
        )}
        {/* gyrophares */}
        {police && (
          <group position={[0, 1.52, 0.1]}>
            <mesh material={mats.noir}><boxGeometry args={[1.1, 0.06, 0.22]} /></mesh>
            <mesh position={[-0.3, 0.08, 0]}><boxGeometry args={[0.45, 0.12, 0.2]} /><meshStandardMaterial color="#2A5AFF" emissive="#2A5AFF" emissiveIntensity={gyro ? (bleu ? 3 : 0.2) : 0.3} /></mesh>
            <mesh position={[0.3, 0.08, 0]}><boxGeometry args={[0.45, 0.12, 0.2]} /><meshStandardMaterial color="#FF2A2A" emissive="#FF2A2A" emissiveIntensity={gyro ? (bleu ? 0.2 : 3) : 0.3} /></mesh>
          </group>
        )}
      </group>
      <Roue at={[-0.72, 0.3, -1.3]} dist={dist} />
      <Roue at={[0.72, 0.3, -1.3]} dist={dist} />
      <Roue at={[-0.72, 0.3, 1.25]} dist={dist} />
      <Roue at={[0.72, 0.3, 1.25]} dist={dist} />
    </group>
  );
};

// voiture garée sous la neige (forme simple)
export const Garee: React.FC<{ at: V3; ry?: number; couleur?: string }> = ({ at, ry = 0, couleur = '#7A2A2A' }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[1.6, 0.6, 4.0]} /><meshStandardMaterial color={couleur} roughness={0.4} metalness={0.2} /></mesh>
    <mesh position={[0, 1.15, 0.2]} castShadow><boxGeometry args={[1.4, 0.5, 1.9]} /><meshStandardMaterial color="#3A4250" roughness={0.2} metalness={0.4} /></mesh>
    <mesh position={[0, 1.45, 0.2]} scale={[1, 0.3, 1]}><boxGeometry args={[1.45, 0.4, 1.95]} /><meshStandardMaterial color="#F4F8FC" roughness={1} /></mesh>
    <mesh position={[0, 0.94, -1.3]} scale={[1, 0.2, 1]}><boxGeometry args={[1.55, 0.3, 1.3]} /><meshStandardMaterial color="#F4F8FC" roughness={1} /></mesh>
    {[[-0.72, -1.3], [0.72, -1.3], [-0.72, 1.25], [0.72, 1.25]].map(([x, z], i) => <mesh key={i} position={[x, 0.3, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.2, 14]} /><meshStandardMaterial color="#1E1E22" /></mesh>)}
  </group>
);

// billet de 5 000 roubles (rouge orangé), tenu ou posé ; liasse = pile
export const Billet: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const t = useMemo(() => canvasTex('dash-billet', 256, 128, (g) => {
    g.fillStyle = '#E09060'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#8A3A2A'; g.lineWidth = 6; g.strokeRect(5, 5, 246, 118);
    g.fillStyle = '#C86A40'; g.beginPath(); g.arc(70, 64, 34, 0, 7); g.fill();
    g.fillStyle = '#5A1E14'; g.font = '900 44px Nunito, sans-serif'; g.textAlign = 'right'; g.fillText('5000', 238, 52);
    g.font = '900 22px Nunito, sans-serif'; g.fillText('РУБЛЕЙ', 238, 100);
  }), []);
  return <mesh position={at} rotation={rot} scale={s}><planeGeometry args={[0.157, 0.069]} /><meshStandardMaterial map={t} side={THREE.DoubleSide} roughness={0.8} /></mesh>;
};
export const Liasse: React.FC<{ at: V3; rot?: V3; s?: number; n?: number }> = ({ at, rot = [0, 0, 0], s = 1, n = 5 }) => (
  <group position={at} rotation={rot} scale={s}>
    {Array.from({ length: n }, (_, i) => <Billet key={i} at={[i * 0.006, i * 0.004, -i * 0.002]} rot={[0, 0, (i - n / 2) * 0.12]} />)}
  </group>
);

// bâton rayé noir et blanc d'agent de la circulation (tenu en main : at = la main)
export const Baton: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const t = useMemo(() => canvasTex('dash-baton', 32, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#1A1A1A' : '#F4F4F0'; g.fillRect(0, i * 32, 32, 32); } }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.022, 0.022, 0.5, 10]} /><meshStandardMaterial map={t} roughness={0.5} /></mesh>
    </group>
  );
};

// ticket de caisse : bande de papier à lignes, `long` en mètres
export const Ticket: React.FC<{ at: V3; rot?: V3; s?: number; long?: number }> = ({ at, rot = [0, 0, 0], s = 1, long = 0.6 }) => {
  const t = useMemo(() => canvasTex(`dash-ticket-${long}`, 128, 512, (g) => {
    g.fillStyle = '#FBFAF4'; g.fillRect(0, 0, 128, 512);
    g.fillStyle = '#3A3A44'; g.font = '900 20px monospace'; g.textAlign = 'center'; g.fillText('MAGASIN', 64, 34);
    for (let y = 60; y < 420; y += 22) { g.fillRect(12, y, 50 + ((y * 7) % 30), 6); g.fillRect(96, y, 20, 6); }
    g.font = '900 24px monospace'; g.fillText('TOTAL', 44, 460); g.fillText('PAYÉ', 64, 494);
  }), [long]);
  return <mesh position={at} rotation={rot} scale={s}><planeGeometry args={[0.13, long]} /><meshStandardMaterial map={t} side={THREE.DoubleSide} roughness={0.9} /></mesh>;
};

// boîte de dashcam (pour les piles de ventes)
export const Boite: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const t = useMemo(() => canvasTex('dash-boite', 256, 160, (g) => {
    g.fillStyle = '#E8402A'; g.fillRect(0, 0, 256, 160);
    g.fillStyle = '#1A1A20'; g.fillRect(70, 40, 116, 64); g.fillStyle = '#3A5AA8'; g.beginPath(); g.arc(160, 72, 20, 0, 7); g.fill();
    g.fillStyle = '#FFF'; g.font = '900 26px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('DVR · HD', 128, 140);
    g.fillStyle = '#FF2A2A'; g.beginPath(); g.arc(90, 56, 7, 0, 7); g.fill();
  }), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), [t]);
  return <mesh position={at} rotation={[0, ry, 0]} scale={s} material={m} castShadow><boxGeometry args={[0.32, 0.2, 0.18]} /></mesh>;
};

// comptoir de magasin (analogie du ticket de caisse) : dessus à COMPTOIR_Y, face vers +z
export const COMPTOIR_Y = 0.95;
export const Comptoir: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, COMPTOIR_Y / 2, 0]} castShadow receiveShadow><boxGeometry args={[2.4, COMPTOIR_Y, 0.7]} /><meshStandardMaterial color="#3A7A5A" roughness={0.6} /></mesh>
    <mesh position={[0, COMPTOIR_Y + 0.02, 0]}><boxGeometry args={[2.5, 0.04, 0.8]} /><meshStandardMaterial color="#E8E4DA" roughness={0.4} /></mesh>
    {/* caisse enregistreuse */}
    <group position={[0.7, COMPTOIR_Y + 0.04, -0.1]}>
      <mesh position={[0, 0.1, 0]} castShadow><boxGeometry args={[0.45, 0.2, 0.4]} /><meshStandardMaterial color="#2A2A32" roughness={0.5} /></mesh>
      <mesh position={[0, 0.32, -0.05]} rotation={[-0.3, 0, 0]}><boxGeometry args={[0.36, 0.22, 0.04]} /><meshStandardMaterial color="#1A1A20" /></mesh>
      <mesh position={[0, 0.32, -0.028]} rotation={[-0.3, 0, 0]}><planeGeometry args={[0.32, 0.18]} /><meshStandardMaterial color="#10301a" emissive="#40E080" emissiveIntensity={0.7} /></mesh>
    </group>
  </group>
);

// grand écran de téléphone (vidéo virale) : face vers +z, contenu dessiné par `draw`
export const Ecran: React.FC<{ at: V3; ry?: number; s?: number; tex: THREE.Texture }> = ({ at, ry = 0, s = 1, tex }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh castShadow><boxGeometry args={[1.0, 1.9, 0.08]} /><meshStandardMaterial color="#1A1A22" metalness={0.4} roughness={0.3} /></mesh>
    <mesh position={[0, 0, 0.041]} onUpdate={noink}><planeGeometry args={[0.92, 1.78]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
  </group>
);

// caméra-repère du studio (icône de dashcam sur un pied) et rayon de visée vers un point
export const Visee: React.FC<{ a: V3; b: V3; k: number; color?: string }> = ({ a, b, k, color = '#FFD84A' }) => {
  if (k <= 0.01) return null;
  const va = new THREE.Vector3(...a), vb0 = new THREE.Vector3(...b);
  const vb = va.clone().lerp(vb0, Math.min(1, k));
  const d = vb.clone().sub(va); const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={va.clone().add(vb).multiplyScalar(0.5)} quaternion={q} onUpdate={noink}>
      <cylinderGeometry args={[0.025, 0.025, L, 8]} /><meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
};

// règlement du ministère de l'Intérieur (2009) : feuille face +z, tampon qui tombe (`kt` 0 → 1)
export const Reglement: React.FC<{ at: V3; rot?: V3; s?: number; kt?: number }> = ({ at, rot = [0, 0, 0], s = 1, kt = 0 }) => {
  const tex = useMemo(() => canvasTex('dash-reglement', 512, 700, (g) => {
    g.fillStyle = '#F4F0E4'; g.fillRect(0, 0, 512, 700);
    g.fillStyle = '#1E1A16'; g.textAlign = 'center';
    g.fillStyle = '#C8A030'; g.beginPath(); g.arc(256, 86, 46, 0, 7); g.fill();
    g.fillStyle = '#1E1A16'; g.font = '900 40px Nunito, sans-serif'; g.fillText('МВД РОССИИ', 256, 186);
    g.font = '900 64px Nunito, sans-serif'; g.fillText('ПРИКАЗ', 256, 262);
    g.font = '900 72px Nunito, sans-serif'; g.fillStyle = '#9A2420'; g.fillText('2009', 256, 346);
    g.fillStyle = 'rgba(30,26,22,0.5)';
    for (let i = 0; i < 11; i++) g.fillRect(60, 392 + i * 24, 392 - (i % 3) * 40, 9);
    g.strokeStyle = '#1E1A16'; g.lineWidth = 6; g.strokeRect(14, 14, 484, 672);
  }), []);
  const stamp = useMemo(() => textTex('dash-tampon-autorise', 512, 160, 'rgba(0,0,0,0)', [{ text: 'AUTORISÉ', size: 100, y: 92, color: '#2A8A3A', weight: 900 }], '#2A8A3A'), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh castShadow><planeGeometry args={[0.6, 0.82]} /><meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} /></mesh>
      {kt > 0 && (
        <mesh position={[0.02, -0.14, 0.01]} rotation={[0, 0, 0.22]} scale={1 + (1 - Math.min(1, kt)) * 1.2}>
          <planeGeometry args={[0.56, 0.175]} /><meshStandardMaterial map={stamp} transparent opacity={Math.min(1, kt * 1.5)} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

// la roche du météore : bloc sombre à fissures rougeoyantes, `s` = rayon en mètres
export const Roche: React.FC<{ at: V3; s?: number; f?: number }> = ({ at, s = 1, f = 0 }) => (
  <group position={at} rotation={[f * 0.02, f * 0.03, 0.3]} scale={s}>
    <mesh><dodecahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#4A3A30" roughness={1} flatShading emissive="#FF6A20" emissiveIntensity={0.25} /></mesh>
    <mesh scale={1.04}><dodecahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#FFB050" wireframe transparent opacity={0.6} /></mesh>
  </group>
);

// pièce d'appartement vue de l'intérieur : mur percé d'une fenêtre (face +z) en z = 0 local, la pièce s'étend vers +z.
// `casse` 0 → 1 : les vitres éclatent vers l'intérieur. Fenêtre : 1,6 × 1,5 m, bas à 0,9 m.
export const Piece: React.FC<{ at: V3; casse?: number }> = ({ at, casse = 0 }) => {
  const shards = useMemo(() => Array.from({ length: 30 }, (_, i) => { const r = (k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; return { x: (r(1) - 0.5) * 1.5, y: 0.95 + r(2) * 1.4, vx: (r(3) - 0.5) * 2.4, vy: r(4) * 1.2, vz: 2 + r(5) * 3, rot: r(6) * 6, s: 0.06 + r(7) * 0.1 }; }), []);
  const mur = '#E8D8B8';
  const W = 1.6, Hh = 1.5, Y0 = 0.9;
  return (
    <group position={at}>
      {/* mur autour de l'ouverture */}
      <mesh position={[-(W / 2 + 1.5), 1.4, 0]}><boxGeometry args={[3, 2.8, 0.25]} /><meshStandardMaterial color={mur} roughness={0.95} /></mesh>
      <mesh position={[W / 2 + 1.5, 1.4, 0]}><boxGeometry args={[3, 2.8, 0.25]} /><meshStandardMaterial color={mur} roughness={0.95} /></mesh>
      <mesh position={[0, Y0 / 2, 0]}><boxGeometry args={[W, Y0, 0.25]} /><meshStandardMaterial color={mur} roughness={0.95} /></mesh>
      <mesh position={[0, (Y0 + Hh + 2.8) / 2, 0]}><boxGeometry args={[W, 2.8 - Y0 - Hh, 0.25]} /><meshStandardMaterial color={mur} roughness={0.95} /></mesh>
      {/* sol, plafond, murs latéraux */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.5]} receiveShadow><planeGeometry args={[7.6, 5]} /><meshStandardMaterial color="#8A5A3A" roughness={0.7} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.8, 2.5]}><planeGeometry args={[7.6, 5]} /><meshStandardMaterial color="#F0ECE4" side={THREE.DoubleSide} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 3.8, 1.4, 2.5]} rotation={[0, -k * Math.PI / 2, 0]}><planeGeometry args={[5, 2.8]} /><meshStandardMaterial color={mur} roughness={0.95} side={THREE.DoubleSide} /></mesh>)}
      {/* rideaux, radiateur, appui */}
      {[-1, 1].map((k) => <mesh key={`c${k}`} position={[k * (W / 2 + 0.3), 1.7, 0.2]}><boxGeometry args={[0.5, 2.0, 0.06]} /><meshStandardMaterial color="#C86A4A" roughness={1} /></mesh>)}
      <mesh position={[0, 0.5, 0.2]}><boxGeometry args={[1.2, 0.5, 0.1]} /><meshStandardMaterial color="#F0F0F0" roughness={0.5} /></mesh>
      <mesh position={[0, Y0 + 0.02, 0.18]}><boxGeometry args={[W + 0.1, 0.04, 0.2]} /><meshStandardMaterial color="#F4F4F0" /></mesh>
      {/* cadre et croisillons */}
      {[[0, Y0 + Hh / 2, 0.06, Hh], [-W / 2, Y0 + Hh / 2, 0.08, Hh], [W / 2, Y0 + Hh / 2, 0.08, Hh], [0, Y0 + Hh * 0.7, W, 0.06], [0, Y0, W, 0.08], [0, Y0 + Hh, W, 0.08]].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.1]}><boxGeometry args={[w, h, 0.06]} /><meshStandardMaterial color="#F4F4F0" roughness={0.6} /></mesh>
      ))}
      {casse <= 0 && [-1, 1].map((k) => <mesh key={`v${k}`} position={[k * W / 4, Y0 + Hh / 2, 0.08]}><planeGeometry args={[W / 2 - 0.06, Hh - 0.06]} /><meshStandardMaterial color="#C8E4F8" roughness={0.05} metalness={0.3} transparent opacity={0.22} depthWrite={false} /></mesh>)}
      {casse > 0 && casse < 1 && shards.map((sh, i) => (
        <mesh key={i} position={[sh.x + sh.vx * casse, sh.y + sh.vy * casse - 2.5 * casse * casse, 0.1 + sh.vz * casse]} rotation={[sh.rot * casse * 4, sh.rot, sh.rot * casse * 3]} onUpdate={noink}>
          <circleGeometry args={[sh.s, 3]} /><meshStandardMaterial color="#E0F4FF" emissive="#A0D0F0" emissiveIntensity={0.4} side={THREE.DoubleSide} transparent opacity={0.9} />
        </mesh>
      ))}
      <pointLight position={[0, 2.4, 2.8]} intensity={3} distance={7} decay={2} color="#fff0d8" />
    </group>
  );
};
