// Personnage étalon (réf. cat.explains.it) : maillage, squelette et poids viennent de Blender
// (blender/etalon.py → public/etalon.glb) ; les textures pixel sont peintes ici, selon les projections UV
// décrites dans le script Blender. On pose le perso en tournant ses os (repère du modèle : x vers sa
// gauche, y en haut, z vers l'avant).
import React, {useEffect, useMemo, useState} from "react";
import {useThree} from "@react-three/fiber";
import {continueRender, delayRender, staticFile} from "remotion";
import * as THREE from "three";
import {GLTFLoader, type GLTF} from "three/examples/jsm/loaders/GLTFLoader.js";
import {rng} from "./tex";

// ------------------------------------------------------------------ peinture pixel
type Ctx = CanvasRenderingContext2D;
type Pix = (x: number, y: number) => boolean;
const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
};
const remplir = (c: Ctx, f: Pix, col: string, x0: number, y0: number, x1: number, y1: number) => {
  c.fillStyle = col;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (f(x + 0.5, y + 0.5)) c.fillRect(x, y, 1, 1);
};
const ell = (cx: number, cy: number, rx: number, ry: number): Pix => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
/** Fond bruité : chaque pixel tire une couleur de la palette selon les poids. */
const bruit = (c: Ctx, r: () => number, w: number, h: number, cols: string[], wts: number[]) => {
  const sum = wts.reduce((a, b) => a + b, 0);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = r() * sum, i = 0;
      while (v > wts[i] && i < cols.length - 1) v -= wts[i++];
      px(c, x, y, 1, 1, cols[i]);
    }
};

const cache = new Map<string, THREE.CanvasTexture>();
/** Texture peinte ; flipY = false comme toute texture glTF : la ligne 0 du canevas est en haut (v = 1 dans Blender). */
const tex = (cle: string, w: number, h: number, peindre: (c: Ctx, r: () => number) => void, repete = true) => {
  let t = cache.get(cle);
  if (t) return t;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  peindre(c, rng([...cle].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) | 0, 7)));
  t = new THREE.CanvasTexture(cv);
  t.flipY = false;
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = repete ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  cache.set(cle, t);
  return t;
};

const C = {
  peau: "#bcafb8", peauOmbre: "#ab9ea8", peauRose: "#c6919a", cicatrice: "#ad6f74",
  noir: "#121218", blanc: "#ffffff",
  cheveux: "#272b38", cheveuxSombre: "#1d2029", cheveuxClair: "#353b4d", reflet: "#6f7895", refletVif: "#a9b2cc",
  lilas: "#a891dc", lilasClair: "#b8a3e6", lilasSombre: "#9580cf", dentelle: "#7d62bd", dentelleSombre: "#634a9f",
  fleur: "#7b4e5c", fleurClaire: "#93606c",
  jean: "#25252c", jeanSombre: "#18181d", jeanClair: "#2a2a32", bouton: "#8a7a64",
};

// ------------------------------------------------------------------ visage (projeté de face : 0,20 × 0,32 m ↔ 100 × 160)
// Canevas : x = 50 + 500·x_modèle, y = 80 − 500·(z − centre de la tête). Les yeux sont à la hauteur du centre.
const VW = 100, VH = 160;
export type Expr = "normal" | "surpris" | "cligne" | "content";

/** Œil droit du perso (à gauche à l'écran), relevé texel par texel sur la référence : # noir, o blanc, . peau.
 *  Le centre du blanc est en colonne 16, ligne 18. L'œil gauche est son miroir. */
const OEIL = [
  "...............###",
  "..............####",
  "..............#######",
  "..............##########",
  ".######.......############",
  ".##########################",
  ".##############################",
  "################################",
  "#################################",
  "##################################",
  "##################################",
  "#################################",
  "###.ooooooooo############o#######",
  "#oooooooooooo############oo######",
  "#oooooooooooo############ooo#####",
  "##ooooooooooo############oooo#####",
  "##ooooooooooo###########ooooo#####",
  "##oooooooooooo##########ooooo#####",
  "##oooooooooooo##########oooooo####",
  "##ooooooooooooo########oooooooo###",
  "##oooooooooooooo#######oooooooo###",
  "###ooooooooooooooo###oooooooooo###",
  "###ooooooooooooooooooooooooooo###",
  "####oooooooooooooooooooooo#######",
  "#####oooooooooo###############",
  ".#############################",
  "..###########################",
  "....################....####",
  "......#####..######......###",
  ".......###...######........#",
  ".......###.....#####",
  ".......##.......###",
  "......##........###",
  "......#.........###",
  ".....##",
];
/** Yeux grands ouverts, même facture : paupière en arc, pupille ronde au milieu, mêmes coulures. */
const OEIL_SURPRIS = (() => {
  const g: string[][] = Array.from({length: 35}, () => Array(34).fill("."));
  const cx = 16.5, cy = 17;
  for (let y = 0; y < 35; y++)
    for (let x = 0; x < 34; x++) {
      const d = ((x - cx) / 15) ** 2 + ((y - cy) / 10.5) ** 2;
      if (d <= 1) g[y][x] = "o";
      else if (d <= 1.45 && (y < cy || d <= 1.2)) g[y][x] = "#";
      if (((x - cx + 1) / 5.5) ** 2 + ((y - cy) / 6.5) ** 2 <= 1) g[y][x] = "#";
    }
  for (const [x, h] of [[9, 3], [15, 4], [16, 4], [22, 3]]) for (let k = 0; k < h; k++) g[4 - k][x] = "#";
  OEIL.slice(27).forEach((l, i) => [...l].forEach((ch, x) => ch === "#" && (g[Math.min(34, 29 + i)][x] = "#")));
  return g.map((l) => l.join(""));
})();
/** Œil fermé : la paupière épaisse posée sur le trait du bas, mêmes coulures. */
const OEIL_FERME = (() => {
  const g: string[][] = Array.from({length: 35}, () => Array(34).fill("."));
  for (let x = 1; x < 33; x++) {
    const y = Math.round(20 + 0.012 * (x - 16) ** 2);
    for (let k = 0; k < 4; k++) g[y + k][x] = "#";
  }
  OEIL.slice(25).forEach((l, i) => [...l].forEach((ch, x) => ch === "#" && 24 + i < 35 && (g[24 + i][x] = "#")));
  return g.map((l) => l.join(""));
})();
/** Bouche relevée sur la référence (centrée 2 texels à droite à l'écran). */
const BOUCHE = [
  ".......................#",
  "....................####",
  "..................#####",
  "........######....####",
  "....##########.#..####",
  "....############..#",
  "..#############",
  "...#####",
];
const BOUCHE_CONTENT = [
  "..##..................##",
  "...##................##",
  "....###............###",
  "......##############",
  "........##########",
];
const BOUCHE_O = ["..####..", ".######.", "##oooo##", "##oooo##", ".######.", "..####.."];

const dessine = (c: Ctx, m: string[], x0: number, y0: number, miroir = false) =>
  m.forEach((l, y) => [...l].forEach((ch, x) => {
    if (ch === ".") return;
    px(c, miroir ? x0 + 33 - x : x0 + x, y0 + y, 1, 1, ch === "#" ? C.noir : C.blanc);
  }));

const visage = (e: Expr) => tex(`etalon-visage-${e}`, VW, VH, (c, r) => {
  bruit(c, r, VW, VH, [C.peau, "#b9acb5", "#c0b4bc"], [80, 10, 10]);
  // bas de la frange peint sur le front : masse sombre entre les yeux, pointe aux coins extérieurs,
  // petit triangle de peau rosée au-dessus de chaque œil (comme sur la référence)
  const bord = (x: number) => {
    const d = Math.min(x, VW - 1 - x);                 // distance au bord du canevas (symétrique)
    const dents = [0, 2, 3, 1, 0, 3, 4, 2][Math.floor(x / 2) % 8];
    if (d < 7) return 100;
    if (d < 12) return 68 + dents;
    if (d < 36) return 56 + Math.round(4 * Math.sin(((d - 12) / 24) * Math.PI)) * 0 + (d > 30 ? (d - 30) * 2 : 0) + (dents > 2 ? 3 : 0);
    return 70 + dents;
  };
  for (let x = 0; x < VW; x++) {
    const y1 = bord(x);
    for (let y = 30; y < y1 && y < VH; y++) px(c, x, y, 1, 1, r() < 0.85 ? C.cheveux : C.cheveuxSombre);
    // peau rosée juste sous la frange
    for (let y = y1; y < y1 + 5 && y < 66; y++) px(c, x, y, 1, 1, "#b99ea5");
  }
  const oeil = e === "surpris" ? OEIL_SURPRIS : e === "cligne" ? OEIL_FERME : OEIL;
  dessine(c, oeil, 7, 62);
  dessine(c, oeil, 59, 62, true);
  // nez : petite tache rosée
  px(c, 50, 96, 3, 2, C.peauRose);
  px(c, 51, 98, 1, 1, C.peauRose);
  if (e === "surpris") dessine(c, BOUCHE_O, 48, 113);
  else if (e === "content") dessine(c, BOUCHE_CONTENT, 41, 112);
  else dessine(c, BOUCHE, 40, 113);
}, false);

// ------------------------------------------------------------------ peau du corps (projetée de face : 0,6 × 0,8 m depuis z 0,7 ; le dos à droite)
const peau = () => tex("etalon-peau", 192, 128, (c, r) => {
  bruit(c, r, 192, 128, [C.peau, "#b9acb5", "#c0b4bc"], [80, 12, 8]);
  const X = (x: number) => Math.round(48 + (x / 0.6) * 96), Y = (z: number) => Math.round((1 - (z - 0.7) / 0.8) * 128);
  // nombril
  px(c, X(0), Y(0.962), 1, 3, "#8f7a84");
  px(c, X(0) - 1, Y(0.962) + 1, 3, 1, "#b8a4ad");
  // égratignures roses sur le cou et les clavicules
  const trait = (x0: number, z0: number, x1: number, z1: number) => {
    const n = Math.max(Math.abs(X(x1) - X(x0)), Math.abs(Y(z1) - Y(z0)));
    for (let i = 0; i <= n; i++) px(c, Math.round(X(x0) + ((X(x1) - X(x0)) * i) / n), Math.round(Y(z0) + ((Y(z1) - Y(z0)) * i) / n), 1, 1, C.cicatrice);
  };
  trait(-0.07, 1.215, -0.02, 1.2);
  trait(0.03, 1.21, 0.08, 1.225);
  trait(-0.015, 1.3, 0.01, 1.27);
  trait(0.05, 1.18, 0.07, 1.16);
  // petit pendentif gris au creux du cou
  px(c, X(0) - 1, Y(1.205), 3, 2, "#6c6a72");
  px(c, X(0), Y(1.205) + 2, 1, 1, "#6c6a72");
});

// ------------------------------------------------------------------ cheveux (projection sphérique : 4 motifs sur le tour, v = élévation)
const cheveux = () => tex("etalon-cheveux", 64, 64, (c, r) => {
  bruit(c, r, 64, 64, [C.cheveux, "#25293a", "#292e3e"], [86, 7, 7]);
  // quelques mèches plus claires, longues et rares
  for (let x = 3; x < 64; x += 11 + Math.floor(r() * 6)) for (let y = 22; y < 64; y++) if (r() < 0.8) px(c, x, y, 1, 1, C.cheveuxClair);
  // reflet brillant en zigzag sur le dessus de la tête (élévation ≈ 0,7 rad)
  for (let x = 0; x < 64; x++) {
    const y = 18 + [0, 1, 1, 0, 0, -1, -1, 0][x % 8];
    if (x % 32 < 9) px(c, x, y, 1, 1, x % 32 < 4 ? C.refletVif : C.reflet);
  }
}, true);

/** Masque des mèches (second jeu d'UV : u en travers, v de la racine à la pointe) : bords crénelés en pixels. */
const masqueMeche = () => {
  const t = tex("etalon-masque-meche", 32, 64, (c, r) => {
    px(c, 0, 0, 32, 64, "#000000");
    let g = 4, d = 4;
    for (let y = 0; y < 64; y++) {
      if (y % 3 === 0) {
        g = 2 + Math.floor(r() * 6);
        d = 2 + Math.floor(r() * 6);
      }
      px(c, g, y, 32 - g - d, 1, "#ffffff");
    }
  }, false);
  t.channel = 1;
  return t;
};

// ------------------------------------------------------------------ haut lilas à fleurs, dentelle aux bords
/** Fleur à cinq pétales (≈ 11 px), brun prune. */
const fleur = (c: Ctx, x: number, y: number) => {
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    for (let d = 2; d <= 5; d++) {
      const l = d < 5 ? 1 : 0;
      for (let w = -l; w <= l; w++)
        px(c, Math.round(x + Math.cos(a) * d - Math.sin(a) * w * 0.8), Math.round(y + Math.sin(a) * d + Math.cos(a) * w * 0.8), 1, 1, C.fleur);
    }
  }
  px(c, x - 1, y - 1, 2, 2, C.fleurClaire);
};
const dentelle = (c: Ctx, r: () => number, w: number, y: number, vers: 1 | -1) => {
  for (let x = 0; x < w; x++) {
    const h = 3 + ((x * 7) % 5 === 0 ? 1 : 0) + (x % 4 === 0 ? 1 : 0);
    for (let k = 0; k < h; k++) px(c, x, y + vers * k, 1, 1, k === h - 1 || r() < 0.15 ? C.dentelleSombre : C.dentelle);
  }
};
const motif = (c: Ctx, r: () => number, w: number, y0: number, y1: number) => {
  for (let y = y0, i = 0; y < y1; y += 18, i++)
    for (let x = (i % 2) * 16 + 8; x < w; x += 32) fleur(c, x + Math.floor(r() * 5), y + Math.floor(r() * 5));
};
/** Torse : 3 motifs sur le tour, v = (z − 0,95) / 0,27 → ourlet ligne 54, encolure ligne 3. */
const haut = () => tex("etalon-haut", 64, 64, (c, r) => {
  bruit(c, r, 64, 64, [C.lilas, C.lilasClair, C.lilasSombre], [86, 7, 7]);
  motif(c, r, 64, 12, 46);
  dentelle(c, r, 64, 52, 1);
  dentelle(c, r, 64, 6, -1);
});
/** Manche : 2 motifs autour du bras, v = (fin − t) / 0,61 → bord de la cloche en bas, haut de la manche ligne ≈ 25. */
const manche = () => tex("etalon-manche", 64, 144, (c, r) => {
  bruit(c, r, 64, 144, [C.lilas, C.lilasClair, C.lilasSombre], [84, 7, 9]);
  motif(c, r, 64, 38, 128);
  dentelle(c, r, 64, 137, 1);
  dentelle(c, r, 64, 28, -1);
});

// ------------------------------------------------------------------ jean (projeté de face : 0,5 × 1 m, le dos à droite)
const jean = () => tex("etalon-jean", 128, 128, (c, r) => {
  bruit(c, r, 128, 128, [C.jean, C.jeanClair, "#212128"], [80, 10, 10]);
  const X = (x: number) => Math.round(32 + (x / 0.5) * 64), Y = (z: number) => Math.round((1 - z) * 128);
  for (const o of [0, 64]) {
    // ceinture
    for (let x = o; x < o + 64; x++) px(c, x, Y(0.94), 1, 3, x % 9 === 0 ? C.jeanSombre : C.jeanClair);
    // plis sombres en V à l'entrejambe et aux genoux
    for (const s of [-1, 1]) {
      for (let k = 0; k < 14; k++) px(c, o + X(s * (0.012 + k * 0.006)), Y(0.83 + k * 0.006), 2, 1, C.jeanSombre);
      for (let k = 0; k < 6; k++) px(c, o + X(s * (0.06 + k * 0.004)), Y(0.48 - k * 0.012), 3, 1, C.jeanSombre);
    }
  }
  // braguette et bouton
  for (let z = 0.86; z < 0.93; z += 0.008) px(c, X(0.004), Y(z), 1, 1, C.jeanSombre);
  px(c, X(0) - 1, Y(0.925), 3, 2, C.bouton);
  // poches arrière
  for (const s of [-1, 1]) for (let x = 0; x < 9; x++) px(c, 64 + X(s * 0.06) - 4 + x, Y(0.88), 1, 1, C.jeanSombre);
});
const chaussure = () => tex("etalon-chaussure", 16, 16, (c, r) => {
  bruit(c, r, 16, 16, ["#ecebf0", "#dedde4"], [80, 20]);
  for (let x = 0; x < 16; x++) px(c, x, 13, 1, 3, "#9a98a2");
});

// ------------------------------------------------------------------ matériaux
/** Lambert lissé + un peu d'émission : les ombres restent lisibles, comme dans un jeu indé. */
const lam = (map: THREE.Texture, o: THREE.MeshLambertMaterialParameters = {}) =>
  new THREE.MeshLambertMaterial({map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.16, ...o});

let MATS: Record<string, THREE.Material> | null = null;
const VISAGES: Expr[] = ["normal", "surpris", "cligne", "content"];
const mats = () =>
  (MATS ??= {
    peau: lam(peau()),
    cheveux: lam(cheveux(), {side: THREE.DoubleSide, emissiveIntensity: 0.1, alphaMap: masqueMeche(), alphaTest: 0.5}),
    haut: lam(haut()),
    manche: lam(manche(), {side: THREE.DoubleSide}),
    jean: lam(jean(), {side: THREE.DoubleSide}),
    chaussure: lam(chaussure()),
    ...Object.fromEntries(VISAGES.map((e) => [`visage-${e}`, lam(visage(e), {emissiveIntensity: 0.22})])),
  });

// ------------------------------------------------------------------ chargement
let MODELE: GLTF | null = null;
const useModele = () => {
  const [g, setG] = useState(MODELE);
  const [attente] = useState(() => (MODELE ? null : delayRender("etalon.glb")));
  useEffect(() => {
    if (MODELE || attente === null) return;
    new GLTFLoader().loadAsync(staticFile("etalon.glb")).then((x) => {
      MODELE = x;
      setG(x);
    });
  }, [attente]);
  // Remotion ne redessine le canevas qu'au changement d'image : on le redessine nous-mêmes une fois le
  // modèle en place, puis on relâche le rendu
  const avance = useThree((s) => s.advance);
  useEffect(() => {
    if (!g || attente === null) return;
    requestAnimationFrame(() => {
      avance(performance.now());
      requestAnimationFrame(() => continueRender(attente));
    });
  }, [g, attente, avance]);
  return g;
};

type Os = {os: THREE.Bone; repos: THREE.Quaternion; monde: THREE.Quaternion};

const prepare = (g: GLTF) => {
  const scene = g.scene;
  scene.updateMatrixWorld(true);
  const os: Record<string, Os> = {};
  const visages: THREE.Mesh[] = [];
  scene.traverse((o) => {
    if ((o as THREE.Bone).isBone) {
      const b = o as THREE.Bone;
      os[b.name] = {os: b, repos: b.quaternion.clone(), monde: b.getWorldQuaternion(new THREE.Quaternion())};
    }
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      const liste = Array.isArray(m.material) ? m.material : [m.material];
      const nouveaux = liste.map((x) => (x.name === "visage" ? mats()["visage-normal"] : mats()[x.name] ?? x));
      m.material = Array.isArray(m.material) ? nouveaux : nouveaux[0];
      if (liste.some((x) => x.name === "visage")) visages.push(m);
    }
  });
  return {scene, os, visages};
};

// ------------------------------------------------------------------ pose
/** Rotation de chaque os, en radians, autour des axes du modèle (x vers sa gauche, y en haut, z vers l'avant). */
export type PoseOs = Partial<Record<string, [number, number, number]>>;
export type PoseEtalon = {pos?: [number, number, number]; ry?: number; os?: PoseOs; expr?: Expr};

const q = new THREE.Quaternion(), qi = new THREE.Quaternion(), e = new THREE.Euler();

export const Etalon: React.FC<{pose: PoseEtalon}> = ({pose}) => {
  const g = useModele();
  const m = useMemo(() => (g ? prepare(g) : null), [g]);
  if (!m) return null;
  // le chargeur glTF retire les points des noms (« bras.L » devient « brasL ») : on normalise les clés
  const rot = new Map(Object.entries(pose.os ?? {}).map(([k, v]) => [THREE.PropertyBinding.sanitizeNodeName(k), v]));
  for (const [nom, o] of Object.entries(m.os)) {
    o.os.quaternion.copy(o.repos);
    const r = rot.get(nom);
    if (!r) continue;
    // delta exprimé dans le repère du modèle, ramené dans le repère de repos de l'os
    q.setFromEuler(e.set(r[0], r[1], r[2], "YXZ"));
    qi.copy(o.monde).invert();
    o.os.quaternion.multiply(qi.multiply(q).multiply(o.monde));
  }
  const mat = mats()[`visage-${pose.expr ?? "normal"}`];
  for (const v of m.visages) v.material = mat;
  return <primitive object={m.scene} position={pose.pos ?? [0, 0, 0]} rotation={[0, pose.ry ?? 0, 0]} />;
};
