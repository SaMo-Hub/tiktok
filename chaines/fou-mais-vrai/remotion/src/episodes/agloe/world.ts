import { Cam, Plane, V3, onPlane } from '../../lib/camera';

// Monde du bureau (cm) : bureau à 75 cm, mur du fond à z = 360

export const DESK_Y = 75;
export const WALL_Z = 360;

// Cadrage de l'image de contrôle validée : premier et dernier plan (boucle)
export const BASE_CAM: Cam = { x: 0, y: 165, z: 40, pitch: 30, f: 1300 };

// Carte posée sur le bureau, légèrement de biais (u vers la droite, v vers la caméra)
const phi = (-5 * Math.PI) / 180;
export const MAP_W = 96;
export const MAP_H = 72;
const mapU: V3 = { x: Math.cos(phi), y: 0, z: Math.sin(phi) };
const mapV: V3 = { x: Math.sin(phi), y: 0, z: -Math.cos(phi) };
const mapCenter: V3 = { x: 0, y: DESK_Y + 0.3, z: 142 };
export const map: Plane = {
  o: {
    x: mapCenter.x - (MAP_W / 2) * mapU.x - (MAP_H / 2) * mapV.x,
    y: mapCenter.y,
    z: mapCenter.z - (MAP_W / 2) * mapU.z - (MAP_H / 2) * mapV.z,
  },
  u: mapU,
  v: mapV,
};
export const AGLOE: [number, number] = [54, 30];
export const agloeWorld = onPlane(map, AGLOE[0], AGLOE[1]);
export const mapWorld = (u: number, v: number) => onPlane(map, u, v);

export const wall: Plane = { o: { x: 0, y: 0, z: WALL_Z }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: -1, z: 0 } };
export const desk: Plane = { o: { x: 0, y: DESK_Y, z: 0 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 0, z: -1 } };

// Positions des personnages derrière le bureau (bas du corps, caché par le plateau)
export const OTTO_HIP: V3 = { x: -36, y: 40, z: 268 };
export const ERNEST_HIP: V3 = { x: 38, y: 40, z: 272 };
export const CENTER_HIP: V3 = { x: 0, y: 40, z: 270 };
export const HEAD_R = 22; // rayon de tête en cm

// Caméra à la verticale d'un point du bureau
export const overhead = (p: V3, height: number, f = 1300): Cam => ({ x: p.x, y: DESK_Y + height, z: p.z, pitch: 90, f });

// Caméra de gros plan sur une tête (hanche + hauteur de tête)
export const faceCam = (hip: V3, dist = 120, f = 1300): Cam => ({ x: hip.x, y: hip.y + 72, z: hip.z - dist, pitch: 8, f });
