import { Cam, Plane, V3 } from '../../lib/camera';

// Monde du bureau des primes (cm) : guichet à 75 cm, mur du fond à z = 360

export const DESK_Y = 75;
export const WALL_Z = 360;
export const HEAD_R = 22; // rayon de tête en cm

// Cadrage de l'image de contrôle : premier et dernier plan (boucle)
export const BASE_CAM: Cam = { x: 0, y: 165, z: 40, pitch: 30, f: 1300 };

export const wall: Plane = { o: { x: 0, y: 0, z: WALL_Z }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: -1, z: 0 } };
// Plateau du guichet : u = x, v = -z (le texte se lit depuis la caméra)
export const desk: Plane = { o: { x: 0, y: DESK_Y, z: 0 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 0, z: -1 } };
export const onDesk = (x: number, z: number, h = 0): V3 => ({ x, y: DESK_Y + h, z });

// Personnages derrière le guichet (bas du corps caché par le plateau)
export const CLERK_HIP: V3 = { x: -40, y: 40, z: 268 };
export const HUNTER_HIP: V3 = { x: 46, y: 40, z: 262 };

// Accessoires posés sur le guichet
export const LEDGER: V3 = onDesk(-16, 136);
export const BASKET: V3 = onDesk(42, 156);
export const RAT_SPOT: V3 = onDesk(14, 182);
