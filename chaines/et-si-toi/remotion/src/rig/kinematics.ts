// Squelette 2D en cinématique directe.
// Repère local : y vers le bas, personnage tourné vers +x, pieds au sol en y = 0.
// Angles en degrés, 0 = membre pendant vers le bas, positif = vers l'avant.

export type Vec = { x: number; y: number };

export type Pose = {
  lean: number; // inclinaison du buste autour de la hanche
  head: number; // inclinaison de la tête par rapport au buste
  armBack: [number, number]; // [épaule, coude relatif]
  armFront: [number, number];
  legBack: [number, number]; // [hanche, genou relatif]
  legFront: [number, number];
  crouch?: number; // abaissement des hanches (assis, accroupi)
};

export const BONES = {
  headR: 95,
  neck: 30,
  torso: 165,
  upperArm: 108,
  foreArm: 100,
  thigh: 118,
  shin: 118,
  foot: 24,
};

export type Joints = {
  hip: Vec;
  shoulder: Vec;
  shoulderBack: Vec;
  shoulderFront: Vec;
  neckTop: Vec;
  head: Vec;
  headAngle: number;
  elbowBack: Vec;
  handBack: Vec;
  elbowFront: Vec;
  handFront: Vec;
  kneeBack: Vec;
  footBack: Vec;
  kneeFront: Vec;
  footFront: Vec;
};

const rad = (d: number) => (d * Math.PI) / 180;
// Direction d'un os pendant (0°) tourné de a degrés vers l'avant.
export const dir = (a: number): Vec => ({ x: Math.sin(rad(a)), y: Math.cos(rad(a)) });
const add = (p: Vec, v: Vec, l: number): Vec => ({ x: p.x + v.x * l, y: p.y + v.y * l });

export const solve = (p: Pose): Joints => {
  const b = BONES;
  const hip0: Vec = { x: 0, y: 0 };
  const up = (a: number): Vec => ({ x: Math.sin(rad(a)), y: -Math.cos(rad(a)) });

  const shoulder = add(hip0, up(p.lean), b.torso);
  const neckTop = add(shoulder, up(p.lean + p.head * 0.4), b.neck);
  const headAngle = p.lean + p.head;
  const head = add(neckTop, up(headAngle), b.headR - 10);

  // Épaules sur les côtés du buste (vue de 3/4).
  const across: Vec = { x: Math.cos(rad(p.lean)), y: Math.sin(rad(p.lean)) };
  const down = up(p.lean + 180);
  const shoulderBack = add(add(shoulder, across, -34), down, 14);
  const shoulderFront = add(add(shoulder, across, 40), down, 14);

  const arm = (from: Vec, [s, e]: [number, number]) => {
    const elbow = add(from, dir(p.lean + s), b.upperArm);
    const hand = add(elbow, dir(p.lean + s + e), b.foreArm);
    return { elbow, hand };
  };
  const leg = ([h, k]: [number, number]) => {
    const knee = add(hip0, dir(h), b.thigh);
    const foot = add(knee, dir(h + k), b.shin);
    return { knee, foot };
  };

  const aB = arm(shoulderBack, p.armBack);
  const aF = arm(shoulderFront, p.armFront);
  const lB = leg(p.legBack);
  const lF = leg(p.legFront);

  // Pose au sol : le pied le plus bas touche y = 0.
  const dy = -Math.max(lB.foot.y, lF.foot.y) + (p.crouch ?? 0);
  const t = (v: Vec): Vec => ({ x: v.x, y: v.y + dy });

  return {
    hip: t(hip0),
    shoulder: t(shoulder),
    shoulderBack: t(shoulderBack),
    shoulderFront: t(shoulderFront),
    neckTop: t(neckTop),
    head: t(head),
    headAngle,
    elbowBack: t(aB.elbow),
    handBack: t(aB.hand),
    elbowFront: t(aF.elbow),
    handFront: t(aF.hand),
    kneeBack: t(lB.knee),
    footBack: t(lB.foot),
    kneeFront: t(lF.knee),
    footFront: t(lF.foot),
  };
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp2 = (a: [number, number], b: [number, number], t: number): [number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
];

export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  lean: lerp(a.lean, b.lean, t),
  head: lerp(a.head, b.head, t),
  armBack: lerp2(a.armBack, b.armBack, t),
  armFront: lerp2(a.armFront, b.armFront, t),
  legBack: lerp2(a.legBack, b.legBack, t),
  legFront: lerp2(a.legFront, b.legFront, t),
  crouch: lerp(a.crouch ?? 0, b.crouch ?? 0, t),
});
