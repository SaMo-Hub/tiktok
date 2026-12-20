import type { Pose } from "./kinematics";

// Bibliothèque de poses nommées. Voir kinematics.ts pour la convention d'angles.
export const POSES = {
  debout: {
    lean: 0, head: 0,
    armBack: [-14, 6], armFront: [14, 8],
    legBack: [-5, 0], legFront: [6, 0],
  },
  tientTasse: {
    lean: 2, head: 2,
    armBack: [-10, 8], armFront: [10, 95],
    legBack: [-5, 0], legFront: [6, 0],
  },
  renverse: {
    lean: 10, head: 6,
    armBack: [-50, 30], armFront: [70, 22],
    legBack: [-14, 4], legFront: [22, -10],
  },
  surpris: {
    lean: -10, head: -8,
    armBack: [-25, -125], armFront: [25, 125],
    legBack: [-10, 0], legFront: [10, 0],
  },
  claque: {
    lean: 0, head: 4,
    armBack: [-8, 6], armFront: [40, 120],
    legBack: [-5, 0], legFront: [6, 0],
  },
  pointe: {
    lean: 3, head: 0,
    armBack: [-8, 6], armFront: [88, 4],
    legBack: [-5, 0], legFront: [8, 0],
  },
  marche1: {
    lean: 4, head: 0,
    armBack: [25, 15], armFront: [-25, 20],
    legBack: [-22, 10], legFront: [24, -18],
  },
  marche2: {
    lean: 4, head: 0,
    armBack: [-25, 20], armFront: [25, 15],
    legBack: [24, -18], legFront: [-22, 10],
  },
  assis: {
    lean: -4, head: 2,
    armBack: [20, 50], armFront: [24, 50],
    legBack: [85, -85], legFront: [90, -90],
    crouch: 0,
  },
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;
