import { spring } from "remotion";
import { EXPRESSIONS, type Expression, type ExpressionName } from "./Face";
import { mixPose, type Pose } from "./kinematics";
import { POSES, type PoseName } from "./poses";

type PoseKey = [number, PoseName | Pose];

const asPose = (p: PoseName | Pose): Pose => (typeof p === "string" ? POSES[p] : p);

// Enchaîne des poses : chaque clé [frame, pose] part de la pose courante avec un ressort.
export const poseAt = (f: number, fps: number, keys: PoseKey[], stiffness = 170): Pose => {
  let pose = asPose(keys[0][1]);
  for (const [at, target] of keys.slice(1)) {
    if (f < at) break;
    const t = spring({ frame: f - at, fps, config: { damping: 15, stiffness, mass: 0.7 } });
    pose = mixPose(pose, asPose(target), t);
  }
  return pose;
};

// Expression en vigueur à la frame f : [[frame, nom], …]
export const exprAt = (f: number, keys: [number, ExpressionName | Expression][]): Expression => {
  let cur = keys[0][1];
  for (const [at, e] of keys) if (f >= at) cur = e;
  return typeof cur === "string" ? EXPRESSIONS[cur] : cur;
};

// Clignement déterministe (0 = ouvert, 1 = fermé), période variable selon la graine.
export const blinkAt = (f: number, seed = 0): number => {
  const period = 95 + (seed % 3) * 17;
  const k = (f + seed * 37) % period;
  return k < 2 ? 1 : k < 4 ? 0.7 : 0;
};

// Respiration : petite oscillation à ajouter à lean.
export const breathe = (f: number, amp = 1.2) => Math.sin(f / 16) * amp;

export const withLean = (p: Pose, d: number): Pose => ({ ...p, lean: p.lean + d });

// Cycle de marche entre marche1 et marche2.
export const walkPose = (f: number, speed = 0.32): Pose => mixPose(POSES.marche1, POSES.marche2, (Math.sin(f * speed) + 1) / 2);
