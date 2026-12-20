import * as THREE from 'three';

// Textures procédurales dessinées sur canvas (aucune image externe) : elles donnent aux décors
// 3D leur densité de détails. Chaque texture est créée une fois par onglet (cache par nom).

const cache = new Map<string, THREE.CanvasTexture>();

// Bruit pseudo-aléatoire déterministe (même image à chaque rendu)
export const rand = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

const make = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeat: [number, number] = [1, 1], color = true) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};

// Tache douce (pour patines, usure)
const blot = (g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
};

// Bronze patiné : fond bronze, plaques de vert-de-gris, frises gravées (meandres et nuages)
export const bronzeTex = () => make('bronze', 1024, 1024, (g, w, h) => {
  const r = rand(7);
  g.fillStyle = '#6b4a2a';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) blot(g, r() * w, r() * h, 10 + r() * 60, `rgba(${120 + r() * 60},${80 + r() * 40},${40 + r() * 20},0.35)`);
  for (let i = 0; i < 90; i++) blot(g, r() * w, r() * h, 12 + r() * 70, `rgba(${60 + r() * 30},${140 + r() * 50},${120 + r() * 40},${0.25 + r() * 0.35})`);
  // frises gravées (bandes horizontales)
  g.strokeStyle = 'rgba(30,18,8,0.75)';
  g.lineWidth = 6;
  for (const y0 of [120, 420, 700]) {
    g.beginPath();
    for (let x = 0; x <= w; x += 64) {
      g.moveTo(x, y0); g.lineTo(x + 48, y0); g.lineTo(x + 48, y0 + 40); g.lineTo(x + 16, y0 + 40); g.lineTo(x + 16, y0 + 16); g.lineTo(x + 32, y0 + 16);
    }
    g.stroke();
    g.strokeRect(-10, y0 - 18, w + 20, 76);
  }
  // nuages en volutes entre les frises
  g.lineWidth = 5;
  for (let i = 0; i < 10; i++) {
    const x = 50 + i * 100, y = 270 + (i % 2) * 40;
    g.beginPath(); g.arc(x, y, 26, Math.PI, 0); g.arc(x + 40, y, 14, Math.PI, Math.PI * 2.6); g.stroke();
  }
}, [1, 1]);

// Tapis : bordure à motifs, champ bleu nuit, rosaces
export const carpetTex = () => make('carpet', 512, 1024, (g, w, h) => {
  g.fillStyle = '#8e1b1b';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d2a5c';
  g.fillRect(60, 0, w - 120, h);
  g.strokeStyle = '#e1b350';
  g.lineWidth = 8;
  g.strokeRect(60, -10, w - 120, h + 20);
  g.strokeRect(80, -10, w - 160, h + 20);
  for (let y = 0; y < h; y += 64) {
    g.fillStyle = '#e1b350';
    g.beginPath(); g.moveTo(30, y); g.lineTo(46, y + 32); g.lineTo(30, y + 64); g.lineTo(14, y + 32); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(w - 30, y); g.lineTo(w - 14, y + 32); g.lineTo(w - 30, y + 64); g.lineTo(w - 46, y + 32); g.closePath(); g.fill();
  }
  for (let y = 128; y < h; y += 256) {
    g.save(); g.translate(w / 2, y);
    g.fillStyle = '#b8282a';
    for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, 40, 22, 46, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#e1b350'; g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.fill();
    g.restore();
    g.strokeStyle = '#e1b350'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(w / 2, y - 128); g.lineTo(w / 2 + 120, y); g.lineTo(w / 2, y + 128); g.lineTo(w / 2 - 120, y); g.closePath(); g.stroke();
  }
}, [1, 9]);

// Parquet ciré
export const floorTex = () => make('floor', 512, 512, (g, w, h) => {
  const r = rand(3);
  for (let i = 0; i < 8; i++) {
    const tone = 70 + r() * 25;
    g.fillStyle = `rgb(${tone + 40},${tone + 6},${tone - 24})`;
    g.fillRect(i * 64, 0, 64, h);
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(i * 64, 0, 3, h);
    g.fillRect(i * 64, Math.floor(r() * h), 64, 3);
    for (let k = 0; k < 10; k++) {
      g.strokeStyle = `rgba(40,20,8,${0.12 + r() * 0.12})`;
      g.beginPath();
      const x = i * 64 + 6 + r() * 54;
      g.moveTo(x, 0); g.bezierCurveTo(x + 6, h / 3, x - 6, (2 * h) / 3, x + 3, h); g.stroke();
    }
  }
}, [12, 20]);

// Laque rouge avec léger veinage
export const lacquerTex = () => make('lacquer', 256, 512, (g, w, h) => {
  const r = rand(11);
  g.fillStyle = '#8e1a14';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = `rgba(${60 + r() * 40},10,8,0.25)`;
    g.lineWidth = 2 + r() * 4;
    const x = r() * w;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, h / 3, x - 10, (2 * h) / 3, x, h); g.stroke();
  }
}, [1, 1]);

// Poutre peinte (frise turquoise, or, rouge — architecture chinoise)
export const beamTex = () => make('beam', 1024, 128, (g, w, h) => {
  g.fillStyle = '#1f4f57';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#b8282a';
  g.fillRect(0, 0, w, 16);
  g.fillRect(0, h - 16, w, 16);
  for (let x = 0; x < w; x += 128) {
    g.fillStyle = '#e1b350';
    g.beginPath(); g.ellipse(x + 64, h / 2, 50, 30, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2e7f6f';
    g.beginPath(); g.ellipse(x + 64, h / 2, 34, 18, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e1b350'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x, 24); g.quadraticCurveTo(x + 14, h / 2, x, h - 24); g.stroke();
  }
}, [4, 1]);

// Soie à motifs (tentures, robes de cour)
export const silkTex = (base = '#a01e22', motif = '#e1b350', key = 'silk') => make(key, 256, 256, (g, w, h) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  g.fillStyle = motif;
  for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) {
    g.beginPath(); g.arc(x + 16, y + 20, 7, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + 9, y + 30, 5, 0, Math.PI * 2); g.arc(x + 23, y + 30, 5, 0, Math.PI * 2); g.fill();
  }
  // plis verticaux
  for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, 0, 10, h); }
}, [4, 4]);

// Pierre appareillée (murs, remparts)
export const stoneTex = (key = 'stone', base = [178, 160, 136]) => make(key, 512, 512, (g, w, h) => {
  const r = rand(5);
  g.fillStyle = '#4a3a2a';
  g.fillRect(0, 0, w, h);
  for (let row = 0; row < 8; row++) {
    const off = row % 2 ? 32 : 0;
    for (let x = -off; x < w; x += 64) {
      const t = 0.8 + r() * 0.3;
      g.fillStyle = `rgb(${base[0] * t},${base[1] * t},${base[2] * t})`;
      g.fillRect(x + 3, row * 64 + 3, 58, 58);
      blot(g, x + 32, row * 64 + 32, 30, 'rgba(0,0,0,0.08)');
    }
  }
}, [6, 3]);

// Tuiles vernissées (toits)
export const tileTex = (key = 'tiles', base = '#2f4f6a') => make(key, 256, 256, (g, w, h) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) {
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 4, 0, 8, h);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + 26, 0, 6, h);
  }
  for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y, w, 4); }
}, [6, 2]);

// Herbe et terre battue
export const grassTex = () => make('grass', 512, 512, (g, w, h) => {
  const r = rand(9);
  g.fillStyle = '#5f8f3e';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) blot(g, r() * w, r() * h, 8 + r() * 30, `rgba(${60 + r() * 60},${110 + r() * 60},${40 + r() * 30},0.4)`);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(30,70,20,${0.3 + r() * 0.4})`; g.fillRect(r() * w, r() * h, 2, 6); }
}, [20, 20]);
export const dirtTex = () => make('dirt', 512, 512, (g, w, h) => {
  const r = rand(13);
  g.fillStyle = '#b08a5a';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) blot(g, r() * w, r() * h, 6 + r() * 30, `rgba(${120 + r() * 40},${90 + r() * 30},${50 + r() * 20},0.45)`);
  for (let i = 0; i < 800; i++) { g.fillStyle = 'rgba(80,55,30,0.5)'; g.fillRect(r() * w, r() * h, 3, 3); }
  g.strokeStyle = 'rgba(70,45,20,0.5)'; g.lineWidth = 10;
  for (const x of [170, 340]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
}, [2, 10]);

// Ciel : dégradé vertical (couleur en haut, à l'horizon)
export const skyTex = (key: string, top: string, mid: string, horizon: string) => make(key, 4, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, top);
  gr.addColorStop(0.55, mid);
  gr.addColorStop(1, horizon);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
}, [1, 1]);

// Écailles (carte de relief en niveaux de gris), raccord parfait : rangées dessinées de bas en haut,
// chaque écaille recouvre le haut des précédentes, motif répété hors du cadre
export const scaleBump = () => make('scales-v2', 256, 256, (g, w, h) => {
  g.fillStyle = '#808080';
  g.fillRect(0, 0, w, h);
  const step = 32;
  for (let row = 8; row >= -1; row--) {
    for (let col = -1; col <= 9; col++) {
      const cx = col * step + (row % 2 ? step / 2 : 0);
      const cy = row * step;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(cx + dx, cy + dy + 8, 2, cx + dx, cy + dy, 20);
        gr.addColorStop(0, '#ffffff');
        gr.addColorStop(0.75, '#9a9a9a');
        gr.addColorStop(1, '#202020');
        g.fillStyle = gr;
        g.beginPath(); g.arc(cx + dx, cy + dy, 19, 0, Math.PI * 2); g.fill();
      }
    }
  }
}, [1, 1], false);
