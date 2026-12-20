// Textures pixel peintes en code : basse définition, filtrage « plus proche voisin » de près
// (on voit les pixels), mipmaps de loin (pas de scintillement). Tout est tiré d'un générateur à
// graine : chaque image du rendu retrouve exactement les mêmes textures.
import * as THREE from "three";

export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, r: () => number, w: number, h: number) => void;

const cache = new Map<string, THREE.CanvasTexture>();
export const tex = (key: string, w: number, h: number, draw: Draw, rep: [number, number] = [1, 1]) => {
  let t = cache.get(key);
  if (t) return t;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  draw(c, rng(hash(key)), w, h);
  t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  cache.set(key, t);
  return t;
};

const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
};
/** Bruit de pixels : chaque pixel tire une couleur de la palette selon les poids. */
export const speckle = (c: Ctx, r: () => number, w: number, h: number, cols: string[], wts: number[]) => {
  const sum = wts.reduce((a, b) => a + b, 0);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = r() * sum, i = 0;
      while (v > wts[i] && i < cols.length - 1) v -= wts[i++];
      px(c, x, y, 1, 1, cols[i]);
    }
};

// ------------------------------------------------------------------ décor
export const sable = (rep: [number, number]) => tex(`sable${rep}`, 32, 32, (c, r, w, h) =>
  speckle(c, r, w, h, ["#f2d79b", "#ecd08f", "#e3c27f", "#f8e3ae", "#d6b371"], [35, 25, 15, 15, 10]), rep);

export const herbe = (rep: [number, number]) => tex(`herbe${rep}`, 32, 32, (c, r, w, h) => {
  speckle(c, r, w, h, ["#5cbf4a", "#52b043", "#6fd057", "#47a03b"], [40, 30, 15, 15]);
  for (let i = 0; i < 40; i++) px(c, Math.floor(r() * w), Math.floor(r() * h), 1, 2, "#86e06a");
}, rep);

export const ecorce = tex("ecorce", 16, 32, (c, r, w, h) => {
  const cols = ["#7a4b26", "#6a3f1f", "#8b5a2e", "#5a3418"];
  for (let x = 0; x < w; x++) {
    const base = cols[Math.floor(r() * cols.length)];
    for (let y = 0; y < h; y++) px(c, x, y, 1, 1, r() < 0.8 ? base : cols[Math.floor(r() * 4)]);
  }
  for (let i = 0; i < 6; i++) px(c, Math.floor(r() * w), Math.floor(r() * h), 1, 3, "#4a2a12");
});

export const cernes = tex("cernes", 16, 16, (c) => {
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5);
      px(c, x, y, 1, 1, d > 7 ? "#5a3418" : Math.floor(d) % 3 === 0 ? "#c99a5c" : "#e8c48a");
    }
});

export const tronc = tex("tronc", 16, 16, (c, r, w, h) => {
  for (let y = 0; y < h; y++) px(c, 0, y, w, 1, y % 4 < 2 ? "#a77b4f" : "#8f6640");
  for (let x = 0; x < w; x += 4) px(c, x, (x / 4) % 2 ? 1 : 3, 2, 1, "#6e4a2c");
  for (let i = 0; i < 10; i++) px(c, Math.floor(r() * w), Math.floor(r() * h), 1, 1, "#b88d5e");
});

/** Palme : nervure au centre, folioles en diagonale, fond transparent. */
export const palme = tex("palme", 32, 16, (c, r) => {
  const g = ["#3fa34d", "#2e8a3e", "#5cc25a", "#4bb052"];
  for (let x = 1; x < 31; x++) {
    const long = Math.round(7 * Math.sin((x / 31) * Math.PI)) + 1;
    for (let k = 1; k <= long; k++) {
      px(c, x - Math.floor(k / 2), 8 - k, 1, 1, g[Math.floor(r() * 4)]);
      px(c, x - Math.floor(k / 2), 7 + k, 1, 1, g[Math.floor(r() * 4)]);
    }
    px(c, x, 7, 1, 2, "#2a6e2f");
  }
});

export const feuillage = tex("feuillage", 16, 16, (c, r, w, h) =>
  speckle(c, r, w, h, ["#3f9e45", "#2f8238", "#58bb4f", "#256b2e"], [35, 30, 20, 15]));

export const roche = tex("roche", 16, 16, (c, r, w, h) =>
  speckle(c, r, w, h, ["#9a9a92", "#8a8a83", "#b0b0a7", "#77776f"], [35, 30, 20, 15]));

export const eauSurface = tex("eauSurface", 32, 32, (c, r, w, h) => {
  speckle(c, r, w, h, ["#3dbbd8", "#37b2d0", "#45c4df"], [50, 30, 20]);
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(r() * w), y = Math.floor(r() * h);
    px(c, x, y, 3, 1, "#c8f6ff");
    px(c, x + 1, y + 1, 1, 1, "#8fe6f7");
  }
}, [100, 54]);

/** Coupe de l'eau vue de face : plus sombre vers le fond. */
export const eauCoupe = tex("eauCoupe", 2, 32, (c) => {
  for (let y = 0; y < 32; y++) {
    const k = y / 31;
    c.fillStyle = `rgba(${Math.round(40 - 25 * k)},${Math.round(185 - 85 * k)},${Math.round(215 - 45 * k)},${0.55 + 0.35 * k})`;
    c.fillRect(0, y, 2, 1);
  }
});

/** Ligne d'eau : vaguelette blanche. */
export const ligneEau = tex("ligneEau", 16, 4, (c) => {
  for (let x = 0; x < 16; x++) {
    const y = [1, 1, 0, 0, 1, 2, 2, 1][x % 8];
    px(c, x, y, 1, 2, "#ffffff");
    px(c, x, y + 2, 1, 1, "#9fe9f8");
  }
}, [400, 1]);

export const algue = tex("algue", 8, 32, (c, r) => {
  for (let y = 0; y < 32; y++) {
    const x = 3 + Math.round(Math.sin(y / 4) * 1.4);
    px(c, x, y, 2, 1, "#3c9a4a");
    if (y % 5 === 0) px(c, x + (y % 10 ? 2 : -2), y, 2, 1, r() < 0.5 ? "#56b85a" : "#2f7f3c");
  }
});

/** Flèche pixel bleue vers le haut (contour sombre, reflet clair). */
export const fleche = tex("fleche", 16, 16, (c) => {
  const forme = [
    "......####......",
    ".....#ab##......",
    "....#abbb##.....",
    "...#abbbbbb#....",
    "..#abbbbbbbb#...",
    ".#abbbbbbbbbb#..",
    "#####abbbb#####.",
    "....#abbbb#.....",
    "....#abbbb#.....",
    "....#abbbb#.....",
    "....#abbbb#.....",
    "....#abbbb#.....",
    "....#abbbb#.....",
    "....#bbbbb#.....",
    "....#######.....",
    "................",
  ];
  const col: Record<string, string> = {"#": "#123b8c", a: "#a9d4ff", b: "#3d8bff"};
  forme.forEach((l, y) => [...l].forEach((ch, x) => ch !== "." && px(c, x, y, 1, 1, col[ch])));
});

export const nuage = (i: number) => tex(`nuage${i}`, 32, 12, (c, r) => {
  const blobs = [[8, 7, 7, 4], [16, 5, 8, 5], [24, 7, 7, 4], [12 + r() * 8, 4, 5, 3]];
  for (let y = 0; y < 12; y++)
    for (let x = 0; x < 32; x++)
      if (blobs.some(([bx, by, rx, ry]) => ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 < 1))
        px(c, x, y, 1, 1, y > 8 ? "#d8ecff" : "#ffffff");
});

/** Ciel en bandes : dégradé volontairement par paliers. */
export const ciel = tex("ciel", 2, 24, (c) => {
  const a = [64, 156, 238], b = [190, 232, 255];
  for (let y = 0; y < 24; y++) {
    const k = y / 23;
    c.fillStyle = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
    c.fillRect(0, y, 2, 1);
  }
});

// ------------------------------------------------------------------ personnage (le reste est dans Perso.tsx)
export const goutte = tex("goutte", 8, 12, (c) => {
  const f = ["...##...", "...##...", "..#aa#..", "..#ab#..", ".#aabb#.", ".#abbb#.", "#aabbbb#", "#abbbbb#", "#abbbbb#", ".#bbbb#.", "..####..", "........"];
  const col: Record<string, string> = {"#": "#2a6fc9", a: "#ffffff", b: "#7cc6ff"};
  f.forEach((l, y) => [...l].forEach((ch, x) => ch !== "." && px(c, x, y, 1, 1, col[ch])));
});

export const corde = tex("corde", 16, 4, (c) => {
  for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) px(c, x, y, 1, 1, (x + y) % 4 < 2 ? "#d9c08a" : "#b89a5e");
});

export type Expr = "normal" | "surpris" | "gene" | "content";
