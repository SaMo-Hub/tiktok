import * as THREE from 'three';
import { rand } from '../../three/textures';

// Le ticket « morpion » de l'épisode 15, dessiné sur canvas. Design propre à la chaîne (pas celui de l'OLG).
// Mécanique documentée (Wired, 2011) : huit grilles de 3 × 3 nombres visibles (1 à 39), et « VOS NUMÉROS »
// cachés sous la couche à gratter (24 nombres). Trois de vos numéros alignés dans une grille = gagné.
// La faille : un nombre qui n'apparaît qu'UNE fois sur les grilles (un « solitaire ») est presque toujours
// parmi vos numéros. Trois solitaires alignés : ticket gagnant, environ neuf fois sur dix.
//
// La donnée est construite pour respecter cette règle : 7 solitaires, tous cachés sous la couche, dont trois
// alignés (grille WIN, ligne WIN_ROW) sur le ticket gagnant ; les autres nombres apparaissent 2 ou 3 fois.

export const WIN = 5; // grille gagnante (0 à 7, lecture en lignes de deux)
export const WIN_ROW = 1; // ligne du milieu

export type TicketData = { grids: number[][]; hidden: number[]; counts: Map<number, number>; singles: Set<number> };

export const makeTicket = (seed: number, gagnant = true): TicketData => {
  const r = rand(seed);
  const pool = Array.from({ length: 39 }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const singles = pool.slice(0, 7); // 7 nombres qui n'apparaîtront qu'une fois
  const rest = pool.slice(7); // 32 nombres répétés : 31 × 2 + 1 × 3 = 65 cases
  const filler: number[] = [];
  rest.forEach((n, i) => { filler.push(n, n); if (i === 0) filler.push(n); });
  for (let i = filler.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [filler[i], filler[j]] = [filler[j], filler[i]]; }
  const cells: (number | null)[] = Array(72).fill(null);
  // trois solitaires alignés dans la grille gagnante (ticket gagnant) ; sinon dispersés
  const winCells = [0, 1, 2].map((c) => WIN * 9 + WIN_ROW * 3 + c);
  const spots = gagnant ? winCells : [WIN * 9 + 0, WIN * 9 + 4, WIN * 9 + 8 - 1];
  singles.slice(0, 3).forEach((n, i) => { cells[spots[i]] = n; });
  // les quatre autres solitaires : un par grille 0, 2, 3, 7, jamais alignés avec un autre solitaire
  [[0, 4], [2, 0], [3, 8], [7, 2]].forEach(([g, c], i) => { cells[g * 9 + c] = singles[3 + i]; });
  let k = 0;
  for (let i = 0; i < 72; i++) if (cells[i] === null) cells[i] = filler[k++];
  const grids = Array.from({ length: 8 }, (_, g) => cells.slice(g * 9, g * 9 + 9) as number[]);
  const counts = new Map<number, number>();
  cells.forEach((n) => counts.set(n!, (counts.get(n!) ?? 0) + 1));
  // vos numéros : les 7 solitaires + 17 nombres répétés, mélangés
  const hidden = [...singles, ...rest.slice(4, 21)];
  for (let i = hidden.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [hidden[i], hidden[j]] = [hidden[j], hidden[i]]; }
  return { grids, hidden, counts, singles: new Set(singles) };
};

export type TicketMode = {
  gratte?: number; // 0 → 1 : la couche des numéros est grattée (de gauche à droite)
  transparent?: number; // 0 → 1 : la couche devient translucide (vue « rayons X » de l'explication)
  compte?: number; // 0 → 1 : les compteurs (×1, ×2, ×3) apparaissent grille par grille
  solitaires?: number; // 0 → 1 : les solitaires s'entourent de jaune
  ligne?: number; // 0 → 1 : trait rouge sur la ligne gagnante
  perdu?: boolean; // ticket perdant (sous la couche : PERDU)
  gain?: string; // montant affiché sous la couche (« 3 $ »)
};

const W = 1024, H = 1536;
const RED = '#D8342A', INK = '#241726', CREAM = '#FFF6E0';
const cache = new Map<string, THREE.CanvasTexture>();

const roundRect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};

// Position (pixels du canvas) du centre d'une case : grille g (0-7), case c (0-8)
export const cellPx = (g: number, c: number) => {
  const gx = g % 2, gy = Math.floor(g / 2);
  const x0 = 70 + gx * 460, y0 = 640 + gy * 214;
  return { x: x0 + 70 + (c % 3) * 140, y: y0 + 34 + Math.floor(c / 3) * 62 };
};
// Position d'un numéro caché i (0-23) : 2 colonnes × 12, dans le panneau du haut
export const hiddenPx = (i: number) => ({ x: 120 + (i % 12) * 72, y: 330 + Math.floor(i / 12) * 110 });

export const ticketTexture = (data: TicketData, seed: number, m: TicketMode = {}) => {
  const q = (v = 0) => Math.round(v * 20) / 20;
  const key = `morpion-${seed}-${q(m.gratte)}-${q(m.transparent)}-${q(m.compte)}-${q(m.solitaires)}-${q(m.ligne)}-${m.perdu}-${m.gain}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d')!;
  // fond et bord
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  g.fillStyle = RED; roundRect(g, 18, 18, W - 36, H - 36, 40); g.lineWidth = 22; g.strokeStyle = RED; g.stroke();
  // motif de X et de O en fond
  g.save(); g.globalAlpha = 0.07; g.fillStyle = RED; g.font = '900 90px Nunito, sans-serif';
  for (let y = 120; y < H; y += 150) for (let x = 40; x < W; x += 170) g.fillText((x / 170 + y / 150) % 2 < 1 ? 'X' : 'O', x, y);
  g.restore();
  // titre
  g.fillStyle = RED; roundRect(g, 60, 50, W - 120, 160, 30); g.fill();
  g.fillStyle = '#FFE14A'; g.font = '1000 118px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeText('MORPION', W / 2, 136); g.fillText('MORPION', W / 2, 136);
  g.fillStyle = INK; g.font = '800 34px Nunito, sans-serif'; g.fillText('3 ALIGNÉS = GAGNÉ !', W / 2, 238);
  // panneau « VOS NUMÉROS » : les numéros, puis la couche argentée par-dessus
  roundRect(g, 60, 270, W - 120, 300, 26); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.font = '900 46px Nunito, sans-serif';
  data.hidden.forEach((n, i) => {
    const p = hiddenPx(i);
    const solo = data.singles.has(n);
    if (solo && (m.solitaires ?? 0) > 0.5 && ((m.transparent ?? 0) > 0.5 || (m.gratte ?? 0) > 0.95)) {
      g.fillStyle = '#FFE14A'; g.beginPath(); g.arc(p.x, p.y, 32, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = INK; g.fillText(String(n), p.x, p.y);
  });
  if (m.perdu || m.gain) {
    g.fillStyle = m.perdu ? '#7a7a80' : '#2E8A4A'; g.font = '1000 120px Nunito, sans-serif';
    g.fillText(m.perdu ? 'PERDU' : m.gain!, W / 2, 420);
  }
  const gr = m.gratte ?? 0, tr = m.transparent ?? 0;
  if (gr < 1) {
    g.save();
    g.beginPath(); g.rect(60 + (W - 120) * gr, 270, (W - 120) * (1 - gr), 300); g.clip();
    g.globalAlpha = 1 - tr * 0.82;
    const lg = g.createLinearGradient(0, 270, W, 570);
    lg.addColorStop(0, '#c9ccd4'); lg.addColorStop(0.5, '#eef0f4'); lg.addColorStop(1, '#a9adb8');
    g.fillStyle = lg; roundRect(g, 60, 270, W - 120, 300, 26); g.fill();
    const rr = rand(seed + 7);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,84,96,${rr() * 0.25})`; g.fillRect(60 + rr() * (W - 120), 270 + rr() * 300, 3, 3); }
    g.fillStyle = '#5a5e6a'; g.font = '900 54px Nunito, sans-serif';
    g.fillText('VOS NUMÉROS', W / 2, 420);
    g.restore();
    // bord gratté irrégulier
    if (gr > 0) { g.fillStyle = 'rgba(160,164,176,0.9)'; for (let y = 275; y < 565; y += 14) g.fillRect(60 + (W - 120) * gr - 6 + Math.sin(y) * 6, y, 10, 10); }
  }
  // les huit grilles
  const cmp = m.compte ?? 0, sol = m.solitaires ?? 0;
  for (let gi = 0; gi < 8; gi++) {
    const gx = gi % 2, gy = Math.floor(gi / 2);
    const x0 = 70 + gx * 460, y0 = 640 + gy * 214;
    roundRect(g, x0, y0, 424, 188, 18); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = 'rgba(36,23,38,0.35)'; g.lineWidth = 4;
    for (const t of [1, 2]) {
      g.beginPath(); g.moveTo(x0 + t * 141, y0 + 12); g.lineTo(x0 + t * 141, y0 + 176); g.stroke();
      g.beginPath(); g.moveTo(x0 + 12, y0 + t * 62); g.lineTo(x0 + 412, y0 + t * 62); g.stroke();
    }
    const shownCount = cmp * 8 > gi;
    data.grids[gi].forEach((n, c) => {
      const p = cellPx(gi, c);
      const cnt = data.counts.get(n) ?? 0;
      const solo = cnt === 1;
      if (solo && sol > 0) {
        g.save(); g.globalAlpha = Math.min(1, sol * 1.5);
        g.fillStyle = '#FFE14A'; g.beginPath(); g.arc(p.x, p.y, 30, 0, Math.PI * 2); g.fill();
        g.lineWidth = 5; g.strokeStyle = '#E8762A'; g.stroke(); g.restore();
      }
      g.fillStyle = sol > 0.5 && !solo ? 'rgba(36,23,38,0.35)' : INK;
      g.font = '900 44px Nunito, sans-serif';
      g.fillText(String(n), p.x, p.y);
      if (shownCount) {
        g.fillStyle = solo ? '#D8342A' : '#2E5AA8'; g.font = '900 24px Nunito, sans-serif';
        g.fillText(`×${cnt}`, p.x + 44, p.y - 18);
      }
    });
  }
  // trait rouge sur la ligne gagnante
  const li = m.ligne ?? 0;
  if (li > 0) {
    const a = cellPx(WIN, WIN_ROW * 3), b = cellPx(WIN, WIN_ROW * 3 + 2);
    g.strokeStyle = RED; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(a.x - 40, a.y); g.lineTo(a.x - 40 + (b.x - a.x + 80) * li, a.y); g.stroke();
  }
  // pied du ticket
  g.fillStyle = INK; g.font = '700 26px Nunito, sans-serif';
  g.fillText('N° 0471-0' + String(100 + seed).slice(-3) + '  ·  LOTERIE  ·  1 $', W / 2, H - 52);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};

// Point d'une case du ticket en coordonnées locales du maillage (ticket de largeur w, centré)
export const cellLocal = (g: number, c: number, w: number) => {
  const p = cellPx(g, c);
  const h = (w * H) / W;
  return [(p.x / W - 0.5) * w, (0.5 - p.y / H) * h] as [number, number];
};
export const hiddenLocal = (i: number, w: number) => {
  const p = hiddenPx(i);
  const h = (w * H) / W;
  return [(p.x / W - 0.5) * w, (0.5 - p.y / H) * h] as [number, number];
};
export const TICKET_RATIO = H / W;
