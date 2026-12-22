// « Le minuteur » partie 1 (v17-minuteur-p1, ville-absurde, 22/12/2026). Kit t4, 9:16, 30 i/s, ~84 s, coupe sèche sur « Pour moi. ».
// Plan : episodes/v17-minuteur-p1/plan-fabrication.md. Horloge = la voix (lignes.json / mots.json). Voix off : bouches fermées.
// Décor LieuMinuteur (repères MN), troupe TroupeMinuteur, objets ObjetsMinuteur. `PLANS` : un objet par plan ({n, t, vue, ecl, jeu, sujet, st, coup}).
// Contrôle chiffré des contacts : outils/controle_minuteur.sh (tableau `CONTACTS`).
import React from "react";
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useFrame, useThree} from "@react-three/fiber";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, squelette4, usePret4} from "./Perso4";
import {Vif} from "./PersoVif4";
import {PersoVifDoux, propsVifDoux} from "./VifDoux";
import {Partie, VIF, bruit} from "./Anim4";
import {Eclairage4} from "./Eclairage4";
import {pose, poser} from "./Poses4";
import {V3, Bx, Sp, emi, memoG, memoM, std} from "./BriquesMinuteur";
import {MN, ECL_MN, JardinMN, CuisineMN, CouloirMN, ChambreLilaMN, SalonMN, RueMN, ForaineMN, RestaurantMN, CabinetMN, COUETTE, Peluche, voieHuit} from "./LieuMinuteur";
import {Couverture, Pancakes, DonDore, PhotoGrandPere, MinuteurPoignet, formatMinuteur} from "./ObjetsMinuteur";
import {ADOS, COUPLE, HUGO, LILA, PEAU_HUGO, PEAU_LILA, LILA_PYJAMA, MAMAN, MEDECIN, PASSANTS, avecMinuteur, Valeur} from "./TroupeMinuteur";
import {CouronneCheveux} from "./AccessoiresMinuteur";
import {LunettesRondes} from "./AccessoiresFillePluie";
import {SacMain} from "../../../../bibliotheque/three/objets/ObjetsSoiree";
import mots from "../../episodes/v17-minuteur-p1/mots.json";
import lignesVoix from "../../episodes/v17-minuteur-p1/lignes.json";

const SLUG = "v17-minuteur-p1";
const AVEC_BRUITAGES = false;
const h = React.createElement;
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number; texte: string}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
const MT = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
LG.forEach((l, i) => {
	const mw = MT.filter((m) => m.ligne === i); let k = -1;
	for (const t of l.texte.split(/\s+/)) {
		if (/[\p{L}\p{N}]/u.test(t)) {k++; if (mw[k] && /[.?!…:]["»”]*$/.test(t)) mw[k].fp = true;}
		else if (k >= 0 && /[.?!…:]/.test(t) && mw[k]) mw[k].fp = true;
	}
});
/** Début de la ligne n (numéro du plan, 1…24). */
const L = (n: number, k = 0) => LG[n - 1].debut + k * (LG[n - 1].fin - LG[n - 1].debut);
/** Début du mot `m` (occurrence `occ`) dans la ligne n. */
const M = (n: number, m: string, occ = 0) => {const w = MT.filter((q) => q.ligne === n - 1 && q.mot === m)[occ]; if (!w) throw new Error(`mot absent : ${n} ${m}`); return w.debut;};
const T_FIN = LG[LG.length - 1].fin + 1.0;            // coupe sèche sur le silence après « Pour moi. »
export const DUREE_MINUTEUR_P1 = Math.round(T_FIN * 30) / 30;
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, k: number) => a + (b - a) * k;
const mv = (a: V3, b: V3, k: number): V3 => [mx(a[0], b[0], k), mx(a[1], b[1], k), mx(a[2], b[2], k)];
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const va = (p: V3) => new THREE.Vector3(...p);
const ar = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];

// ---------------------------------------------------------------- caméra
export type Vue = {de: V3; vers: V3; fov?: number; flou?: number; up?: V3; penche?: number; near?: number};
/** Glisse linéaire de `de`→`a` (la caméra est déjà en mouvement à la 1re image). */
const gl = (de: V3, a: V3, vers: V3, aVers: V3 = vers, o: Partial<Vue> = {}) => (_t: number, d: number, dur: number): Vue => {
	const k = cl(d / dur, 0, 1);
	return {de: mv(de, a, k), vers: mv(vers, aVers, k), ...o};
};
/** Gros plan : à `d` du point, côté `az` (° ; 0 = +z), qui s'approche de `pas` et tourne de `tourne`°. */
const gros = (c: V3, az: number, d: number, o: {fov?: number; flou?: number; dy?: number; pas?: number; tourne?: number; penche?: number} = {}) => (_t: number, t: number, dur: number): Vue => {
	const k = cl(t / dur, 0, 1), a = rad(az + (o.tourne ?? 0) * k), D = d - (o.pas ?? 0.7) * k;
	return {de: [c[0] + sin(a) * D, c[1] + (o.dy ?? 0.15), c[2] + cos(a) * D], vers: c, fov: o.fov ?? 28, flou: o.flou ?? 3, penche: o.penche};
};
const Cam: React.FC<{v: Vue}> = ({v}) => {
	const {camera} = useThree();
	const poserCam = () => {
		const c = camera as THREE.PerspectiveCamera;
		c.position.set(...v.de);
		if (v.up) c.up.set(...v.up); else c.up.set(sin(rad(v.penche ?? 0)), cos(rad(v.penche ?? 0)), 0);
		c.lookAt(...v.vers); c.fov = v.fov ?? 40; c.near = v.near ?? 0.25; c.far = 1400; c.updateProjectionMatrix();
	};
	poserCam(); useFrame(poserCam);
	return null;
};

// ---------------------------------------------------------------- acteurs
export type AcT = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; tenus?: ("brasD" | "brasG")[]};
const REPOS: Angles4 = {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]};
export const argsAc = ({vif, humeur, parties, tenus, ...p}: AcT): Perso4Props & Vif => {
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	const jambes = !!p.a && (lev(p.a.jambeD as number[]) > 20 || lev(p.a.jambeG as number[]) > 20 || Math.abs(p.a.racine?.[0] ?? 0) > 0.3);
	let pa: readonly Partie[] = parties ?? (jambes ? VIF.haut : levee ? VIF.souffle : VIF.debout);
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as "brasD"));
	return {ampl: 0.6, parties: pa, vif: vif ?? 1.3, humeur: humeur ?? "calme", ...p, parle: 0} as Perso4Props & Vif;
};
const Ac: React.FC<AcT> = (p) => <PersoVifDoux {...argsAc(p)} />;
const acteur = (nom: string, tn: Tenue4, t: number, o: Partial<AcT> = {}): AcT => ({nom, t, ...tn, pos: [0, 0, 0], lacet: 0, expr: "neutre", ...o, ...(o.a ? {a: {...REPOS, ...o.a}} : {a: REPOS})} as AcT);
/** Repère monde de la paume (cote 1 = gauche) ; `G` = groupe qui contient l'acteur. */
export const paume = (f: AcT, cote: 1 | -1, G?: THREE.Matrix4): THREE.Matrix4 => {const m = repereMain4(propsVifDoux(argsAc(f)), cote); return G ? G.clone().multiply(m) : m;};
const posPaume = (f: AcT, cote: 1 | -1) => new THREE.Vector3().setFromMatrixPosition(paume(f, cote));
/** Point local du repère de la paume → monde. */
const local = (f: AcT, cote: 1 | -1, p: V3, G?: THREE.Matrix4) => ar(va(p).applyMatrix4(paume(f, cote, G)));
export const mat = (pos: V3, rot: V3 = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(va(pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(s, s, s));
// IK : Gauss-Newton amorti sur 3 angles (épaule, écart, coude), par continuation depuis la pose demandée (solution continue de la cible)
const resoudre = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle = cote < 0 ? "brasD" : "brasG", a0 = (f.a?.[cle] as number[]) ?? [60, 10, 60];
	const mk = (q: number[]): AcT => ({...f, tenus: f.tenus?.includes(cle) ? f.tenus : [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], cl(a0[2] ?? 0, 6, 150)], P = posPaume(mk(q), cote), e = T.clone().sub(P), lam = 1e-3;
	for (let it = 0; it < 24 && e.length() > 0.004; it++) {
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1; return posPaume(mk(q2), cote).sub(P);});
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? lam : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		const qn = q.map((v, k) => v + cl(dl[k], -20, 20)); qn[0] = cl(qn[0], -150, 172); qn[1] = cl(qn[1], -125, 125); qn[2] = cl(qn[2], 6, 150);
		const Pn = posPaume(mk(qn), cote), en = T.clone().sub(Pn);
		if (en.length() < e.length()) {q = qn; P = Pn; e = en; lam = Math.max(lam / 3, 1e-6);} else lam *= 4;
	}
	return mk(q);
};
export const tendre = (f: AcT, cote: 1 | -1, cible: V3): AcT => {
	const P0 = posPaume(f, cote), T = va(cible);
	let g = f;
	for (let i = 1; i <= 6; i++) g = resoudre(g, cote, P0.clone().lerp(T, i / 6));
	return g;
};

// ---------------------------------------------------------------- le minuteur : valeurs
const J = 86400;
const sec = (j: number, hh: number, mm: number, ss: number) => j * J + hh * 3600 + mm * 60 + ss;
const AJ = (jours: number) => {const n = Math.max(0, Math.round(jours)); return `${Math.floor(n / 365)} A ${n % 365} J`;};
const YM = 0.3;
const lila = (t: number, valeur: number, o: Partial<AcT> = {}, tn: Tenue4 = LILA) => acteur("Lila", avecMinuteur(tn, {valeur, y: YM} as Valeur), t, o);
const hugo = (t: number, o: Partial<AcT> = {}, v: Valeur = {texte: "68 A 114 J"}) => acteur("Hugo", avecMinuteur(HUGO, {...v, y: YM} as Valeur), t, o);
const passantAc = (i: number, t: number, o: Partial<AcT> = {}, v?: Valeur) => acteur(`P${i}`, v ? avecMinuteur(PASSANTS[i % 8], {...v, y: YM} as Valeur) : PASSANTS[i % 8], t, o);

// ---------------------------------------------------------------- insert du minuteur : la caméra devant l'écran, texte droit
/** Vue plein cadre de l'écran au poignet gauche de `f` : `d` distance (× taille), `az`/`el` léger décalage, approche `pas`. */
const insMin = (f: AcT, k: number, o: {d?: number; pas?: number; cote?: number; haut?: number; G?: THREE.Matrix4; fov?: number; flou?: number; coupe?: number} = {}): Vue => {
	const m = paume(f, 1, o.G), C = new THREE.Vector3(0, YM, 0.668).applyMatrix4(m);
	const n = new THREE.Vector3(0, 0, 1).transformDirection(m), u = new THREE.Vector3(0, 1, 0).transformDirection(m), x = new THREE.Vector3(1, 0, 0).transformDirection(m);
	const tl = f.taille ?? 1, d = ((o.d ?? 5.4) - (o.pas ?? 0.8) * k) * tl;
	const dir = n.clone().addScaledVector(x, o.cote ?? 0.22).addScaledVector(u, o.haut ?? -0.34).normalize();
	return {de: ar(C.clone().addScaledVector(dir, d)), vers: ar(C), fov: o.fov ?? 30, flou: o.flou ?? 2.2, up: ar(u), near: o.coupe === undefined ? 0.2 : d - o.coupe};
};
const tete = (f: AcT, dy = 0): V3 => {const sq = squelette4(propsVifDoux(argsAc(f))); const p = new THREE.Vector3().setFromMatrixPosition(sq.tete); return [p.x, p.y + dy, p.z];};

// ---------------------------------------------------------------- petits objets
const Papillon: React.FC<{p: V3; t: number; ry?: number}> = ({p, t, ry = 0}) => {
	const g = memoG("mn-aile", () => {const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.35, 0.55, 0.6, 0.3); s.quadraticCurveTo(0.65, 0.02, 0.2, 0); s.quadraticCurveTo(0.55, -0.15, 0.38, -0.4); s.quadraticCurveTo(0.15, -0.38, 0, 0); return new THREE.ShapeGeometry(s);});
	const m = memoM("mn-aile", () => new THREE.MeshBasicMaterial({color: new THREE.Color("#ff9a2a").multiplyScalar(1.1), side: THREE.DoubleSide, toneMapped: false}));
	const a = 0.25 + 1.0 * Math.abs(sin(t * 17));
	return <group position={p} rotation={[0.9, ry, 0]}>{[-1, 1].map((s) => <group key={s} rotation={[0, -s * a, 0]}><mesh geometry={g} material={m} scale={[s, 1, 1]} /></group>)}<Bx p={[0, -0.02, 0]} s={[0.07, 0.5, 0.07]} c="#2a1a10" /></group>;
};
/** Lunettes du médecin, tenues dans la main (repère de la paume). */
const LunettesMain: React.FC = () => <group position={[0.0, -0.25, 0.85]} rotation={[0.1, 0, 0.12]} scale={1.35}><group position={[0, 0.085, -0.6]}><LunettesRondes c="#3a3440" y={-0.085} r={0.165} ecart={0.215} /></group></group>;
const MEDECIN_SANS = {...MEDECIN, extraTete: h(CouronneCheveux, {c: "#8a8078"}), objetD: h(LunettesMain)} as unknown as Tenue4;
/** Larmes sèches sur les joues de Lila (extraTete). */
const Larmes: React.FC = () => {
	const m = memoM("mn-larme", () => new THREE.MeshStandardMaterial({color: "#bfe2ff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, emissive: "#5a8ac0", emissiveIntensity: 0.5}));
	const g = memoG("mn-larme", () => new THREE.SphereGeometry(1, 10, 8));
	return <group>{[[-0.3, -0.24, 0.04, 0.11], [-0.34, -0.38, 0.035, 0.05], [0.31, -0.22, 0.03, 0.09], [0.36, -0.34, 0.045, 0.045]].map(([x, y, r, l], i) => <mesh key={i} geometry={g} material={m} position={[x, y, Math.sqrt(Math.max(0.01, 0.37 - x * x)) + 0.01]} scale={[r, l, 0.02]} />)}</group>;
};
const LILA_PLEURS: Tenue4 = {...LILA_PYJAMA, extraTete: h(React.Fragment, null, LILA_PYJAMA.extraTete as React.ReactNode, h(Larmes))};
/** Lumière sous la porte avec l'ombre des deux petits pieds (côté chambre, z < 0). */
const texDoux = (cle: string, c: string, dur: number) => memoM(cle, () => {
	const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d")!;
	const gr = g.createRadialGradient(64, 64, 64 * dur, 64, 64, 64); gr.addColorStop(0, c); gr.addColorStop(1, c.slice(0, 7) + "00"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
	return new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false});
});
const OmbrePieds: React.FC<{t: number}> = ({t}) => <group>
	<mesh geometry={memoG("mn-jour", () => new THREE.PlaneGeometry(3.5, 0.28))} material={emi("#ffc070", 1.5)} position={[0, 0.03, -0.34]} rotation={[-PI / 2, 0, 0]} />
	<mesh geometry={memoG("mn-halo", () => new THREE.PlaneGeometry(1, 1))} material={texDoux("mn-halo", "#ffb860c0", 0.1)} position={[0, 0.035, -0.75]} rotation={[-PI / 2, 0, 0]} scale={[4.4, 1.5, 1]} />
	{[0.65, 1.3].map((x, i) => {const b = sin(t * 3.1 + i * 2.4) * 0.07; return <group key={x} position={[x + b, 0.045, -0.5 - Math.max(0, b)]}>
		<mesh geometry={memoG("mn-pied2", () => new THREE.PlaneGeometry(1, 1))} material={texDoux("mn-pied2", "#100804f0", 0.45)} rotation={[-PI / 2, 0, 0]} scale={[0.46, 0.78, 1]} />
		{[-0.14, -0.04, 0.06, 0.15].map((o, j) => <mesh key={o} geometry={memoG("mn-pied2", () => new THREE.PlaneGeometry(1, 1))} material={texDoux("mn-orteil", "#100804d0", 0.3)} position={[o, 0.004 + j * 0.001, -0.4]} rotation={[-PI / 2, 0, 0]} scale={[0.14, 0.15, 1]} />)}
	</group>;})}
</group>;

// ---------------------------------------------------------------- poses
const marche = (t: number, ph = 0): Angles4 => pose("marcher", t + ph);
const genoux = (t: number): Angles4 => poser({jambeD: [-8, 98, 0, 4], jambeG: [-8, 98, 0, 4], taille: [4, 0, 0], brasD: [30, 8, 40], brasG: [30, 8, 40], cou: [sin(t * 1.4) * 2, 0, 0]});
const ASSIS: Angles4 = {jambeD: -88, jambeG: -88, taille: [-2, 0, 0], brasD: [22, 6, 40], brasG: [22, 6, 40]};
/** Lève l'avant-bras gauche pour montrer le minuteur (écran vers l'avant et le haut). */
const montre: [number, number, number, number] = [30, 4, 58, 0];

// ================================================================ PLANS
type Plan = {n: string; t: number; vue: (t: number, d: number, dur: number) => Vue; ecl?: string; cible?: V3; lieu: (t: number, d: number) => React.ReactNode;
	jeu?: (t: number, d: number) => React.ReactNode; sujets?: (t: number, d: number) => V3[]; rayon?: number; st?: number; coup?: number; face?: number};

// ---- 1a : le câlin (image choc) : Lila saute au cou d'Hugo à genoux
const CALIN = (t: number, d: number, pos: V3, lacetH: number, v: number, pyj: boolean) => {
	const k = lis(k01(d, 0, 0.55)), a = rad(lacetH), fx = sin(a), fz = cos(a), sx = cos(a), sz = -sin(a);    // f = devant d'Hugo, s = son côté gauche
	let H = hugo(t, {pos, lacet: lacetH, a: {...genoux(t), brasD: [6, 10, 14], brasG: [6, 10, 14], cou: [16, 16, -4]}, expr: "triste", vif: 0.6, parties: ["cou"], regard: [0.45, -0.55]});
	const HM = squelette4(propsVifDoux(argsAc(H))).haut;
	const loc = (x: number, y: number, z: number): V3 => ar(new THREE.Vector3(x, y, z).applyMatrix4(HM));
	H = tendre(H, 1, loc(1.5, 0.2, 0.6));
	const S = loc(mx(2.4, 1.85, k), mx(2.1, 2.45, k), mx(-1.3, -0.35, k)), saut = sin(PI * k01(d, 0, 0.55)) * 0.45;
	let Li = lila(t, v, {pos: [S[0], S[1] - 2.81 + saut, S[2]], lacet: lacetH - 8, expr: pyj ? "tendre" : "rire", vif: 0.35, parties: ["cou"],
		a: {cou: [2, -10, -10], jambeD: [-6, 24], jambeG: [8, 40], taille: [4, 0, 0]}}, pyj ? LILA_PYJAMA : LILA);
	Li = tendre(Li, -1, mv(loc(0.9, 2.0, 0.1), loc(0.6, 1.92, 0.7), k));
	// poignet du minuteur au premier plan : torsion de l'avant-bras qui tourne le cadran vers la caméra
	const cam = va([pos[0] + fx * 9 + sx, pos[1] + 5.5, pos[2] + fz * 9 + sz]), but = loc(1.75, 1.55, 1.25);
	let best = Li, score = -9;
	for (const tor of [-90, -60, -30, 0, 30, 60, 90]) {
		const essai = tendre({...Li, a: {...Li.a, brasG: [50, 6, 40, tor]}} as AcT, 1, but), m = paume(essai, 1);
		const C = new THREE.Vector3(0, YM, 0.668).applyMatrix4(m), n = new THREE.Vector3(0, 0, 1).transformDirection(m), u = new THREE.Vector3(0, 1, 0).transformDirection(m);
		const sc = n.dot(cam.clone().sub(C).normalize()) + 0.25 * u.y - posPaume(essai, 1).distanceTo(va(but));
		if (sc > score) {score = sc; best = essai;}
	}
	return {H, Li: best};
};
/** Caméra du câlin : devant Hugo, les deux visages et le poignet, descend vers le cadran. */
const camCalin = (H: AcT, Li: AcT, pos: V3, lacetH: number, k: number): Vue => {
	const a = rad(lacetH), f = new THREE.Vector3(sin(a), 0, cos(a)), sv = new THREE.Vector3(cos(a), 0, -sin(a));
	const h1 = va(tete(H)), h2 = va(tete(Li)), w = va(local(Li, 1, [0, 0.4, 0.6]));
	const vers = h1.clone().multiplyScalar(1.6).add(h2).add(w).divideScalar(3.6).lerp(w, 0.05 + 0.08 * k).add(new THREE.Vector3(0, 0.25, 0));
	const de = vers.clone().addScaledVector(f, 10.6 - 2.2 * k).addScaledVector(sv, 3.6).add(new THREE.Vector3(0, 1.8, 0));
	return {de: ar(de), vers: ar(vers), fov: mx(37, 33, k), flou: 2.2};
};
const C1: V3 = [0, 0, 1];
const A1b = (t: number, d: number) => CALIN(t, d, C1, 24, sec(2, 21, 14, 6) - d * 9, false);
// ---- 1a (corrections-b) : caméra derrière Hugo ; Lila face caméra, les bras autour de son cou, son cadran posé sur son épaule
const MinuteurGros: React.FC<{valeur: number}> = ({valeur}) => <group position={[0, 0.34, 0]} scale={1.35}><MinuteurPoignet valeur={valeur} y={0} s={0.92} eclat={1.25} /></group>;
/** centre du cadran (repère monde) et direction de sa normale */
const cadranDe = (f: AcT) => {const m = paume(f, 1); return {C: new THREE.Vector3(0, 0.34, 1.0).applyMatrix4(m), n: new THREE.Vector3(0, 0, 1).transformDirection(m), u: new THREE.Vector3(0, 1, 0).transformDirection(m)};};
const BUT1a = va([0.98, 4.1, 0.6]), CAM1a = va([0.5, 7.6, -5.8]);
const A1a = (t: number, d: number) => {
	const k = lis(k01(d, 0, 0.55)), saut = sin(PI * k01(d, 0, 0.55)) * 0.2, v = sec(2, 21, 14, 6) - d * 9 - d * d * 4;
	let H = hugo(t, {pos: C1, lacet: 0, a: {...genoux(t), brasD: [6, 10, 14], brasG: [20, 10, 40], cou: [8, 0, 17]}, expr: "triste", vif: 0.5, parties: ["cou"]});
	let Li = acteur("Lila", {...LILA, extraMainG: h(MinuteurGros, {valeur: v})} as Tenue4, t, {pos: [mx(2.1, 1.68, k), mx(0.6, 1.12, k) + saut, mx(2.6, 1.95, k)], lacet: 180, expr: "rire", vif: 0.3, parties: ["cou"],
		a: {cou: [-16, 0, 10], jambeD: [-6, 24], jambeG: [8, 40]}});
	Li = tendre(Li, -1, mv([2.6, 3.4, 1.5], [1.75, 3.6, 0.85], k));
	// bras gauche : le cadran (pas la paume) vise l'épaule d'Hugo, écran tourné vers la caméra
	const but = mv([0.6, 3.6, 1.0], ar(BUT1a), k);
	let best = Li, score = -1e9;
	for (let tor = -180; tor < 180; tor += 15) {
		let cible = va(but), essai = Li;
		for (let it = 0; it < 2; it++) {
			essai = tendre({...Li, a: {...Li.a, brasG: [80, -30, 20, tor]}} as AcT, 1, ar(cible));
			cible = va(but).add(posPaume(essai, 1).sub(cadranDe(essai).C));
		}
		const c = cadranDe(essai);
		const vue = va(BUT1a.toArray() as V3).sub(CAM1a).normalize(), droite = vue.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), haut = droite.clone().cross(vue);
		const sc = c.n.dot(CAM1a.clone().sub(c.C).normalize()) * 1.4 + c.u.dot(haut) - Math.abs(c.u.dot(droite)) * 1.2 - c.C.distanceTo(va(but));
		if (sc > score) {score = sc; best = essai;}
	}
	return {H, Li: best};
};
const cam1a = (t: number, d: number, dur: number): Vue => {
	const {Li} = A1a(t, d), k = lis(cl(d / dur, 0, 1)), w = cadranDe(Li).C;
	const vers = va([0.98, 4.15, 1.0]).lerp(w, 0.08 + 0.3 * k);
	const de = vers.clone().add(CAM1a.clone().sub(vers).multiplyScalar(1 - 0.14 * k));
	return {de: ar(de), vers: ar(vers), fov: mx(38, 33, k), flou: 1.4};
};

// ---- 8a : Lila court après un papillon
const A8a = (t: number, d: number) => {
	const x = -5 + d * 3.4, z = 2.5 + sin(d * 2) * 0.5, c = pose("courir", t);
	return lila(t, sec(2, 23, 41, 12) - d, {pos: [x, Math.abs(sin(t * 9.4)) * 0.18, z], lacet: 75, a: {...c, brasD: [34, 62, 20], brasG: [30, 70, 24], cou: [-18, 0, 0]}, expr: "rire", parties: ["cou"]});
};
// ---- 15a : Hugo porte Lila sur son dos, bras écartés
const A15 = (t: number, d: number) => {
	const x = -3.4 + d * 2.2, bob = Math.abs(sin(t * 5.6)) * 0.14, pos: V3 = [x, bob, 3];
	const m = marche(t);
	let H = acteur("Hugo", HUGO, t, {pos, lacet: 90, expr: "joie", vif: 0.5, parties: ["cou"], a: {jambeD: m.jambeD, jambeG: m.jambeG, taille: [10, 0, 0], brasD: [-26, 16, 30], brasG: [-26, 16, 30], cou: [-4, 0, 0]}});
	const Li = lila(t, sec(2, 18, 2, 40) - d * 240, {pos: [x - 1.15, 2.65 + bob, 3], lacet: 90, expr: "rire", vif: 0.6, parties: ["cou"], a: {jambeD: [-22, 30, 0, 36], jambeG: [-22, 30, 0, 36], brasD: [4, 92 + sin(t * 5.6) * 5, 4], brasG: [4, 92 - sin(t * 5.6) * 5, 4], cou: [-6, 0, sin(t * 3) * 5]}});
	H = tendre(H, 1, [x - 0.7, 3.35 + bob, 1.75]); H = tendre(H, -1, [x - 0.7, 3.35 + bob, 4.25]);
	return {H, Li};
};
// ---- 11 : Lila compare son poignet à celui d'Hugo (à genoux)
const A11 = (t: number, d: number, tape: number) => {
	const H = hugo(t, {pos: [-1.35, 0, 1.6], lacet: 16, a: {...genoux(t), brasG: [26, -2, 46], cou: [8, 22, 0]}, expr: "tendre", vif: 0.8, parties: ["cou", "taille"], regard: [0.5, -0.3]});
	let Li = lila(t, sec(2, 15, 3, 9) - d, {pos: [1.75, 0, 2.7], lacet: -18, a: {brasG: [42, -14, 52], cou: [-6, -20, 6], taille: [2, 0, 0]}, expr: "sourire", humeur: "joyeux", regard: [-0.3, 0.1]});
	if (tape > 0) {
		const C = va(local(H, 1, [0, 0.5, 0.95]));
		const coup = Math.abs(sin(d * 9)) * 0.22;
		Li = tendre(Li, -1, [C.x, C.y + 0.05 + coup, C.z]);
	}
	return {H, Li};
};
// ---- 16a : le câlin du soir (chambre de Lila)
const A16 = (t: number, d: number) => CALIN(t, d + 0.45, [0.6, 0, -1.8], -20, sec(2, 13, 39, 49) - d * 3, true);
// ---- 5 : deux mains qui se touchent
const A5 = (t: number, d: number) => {
	const kk = t >= M(5, "tout") ? 1 : 0, kb = t >= M(5, "coup") ? 1 : 0;
	let A = acteur("A5", avecMinuteur(PASSANTS[2], {texte: kk ? "00:00:00" : "23 A 301 J", y: YM} as Valeur), t, {pos: [-1.75, 0, 0], lacet: 68, a: {cou: [4, 0, 0]}, expr: "tendre", vif: 0.6, parties: ["cou"]});
	let B = acteur("B5", avecMinuteur(PASSANTS[1], {texte: kb ? "65 A 92 J" : "41 A 156 J", y: YM} as Valeur), t, {pos: [1.75, 0, 0], lacet: -68, a: {cou: [4, 0, 0]}, expr: "tendre", vif: 0.6, parties: ["cou"]});
	const k = lis(k01(d, 0, 0.9));
	A = tendre(A, 1, mv([-1.0, 2.2, -0.2], [-0.2, 3.0, 0.15], k));
	B = tendre(B, 1, mv([1.0, 2.2, 1.0], [0.2, 3.0, 0.55], k));
	return {A, B};
};
// ---- 4c : le couple timide (assis, avant-bras sur la nappe)
const A4c = (t: number, d: number) => {
	const k = lis(k01(d, 0.1, 0.9)), dl = Math.max(0, t - M(4, "Les", 1));
	let G = acteur("Couple0", avecMinuteur(COUPLE[0], {texte: AJ(47 * 365 + 301 - dl * 37), y: YM} as Valeur), t, {pos: [-2.55, -0.5, -2], lacet: 82, a: {...ASSIS, cou: [mx(2, 9, k), mx(0, -10, k), 0]}, expr: d > 0.6 ? "gene" : "sourire", vif: 0.8, parties: ["cou"]});
	let F = acteur("Couple1", avecMinuteur(COUPLE[1], {texte: AJ(52 * 365 + 6 - dl * 41), y: YM} as Valeur), t, {pos: [2.55, -0.5, -2], lacet: -82, a: {...ASSIS, cou: [mx(2, 9, k), mx(0, 10, k), 0]}, expr: d > 0.8 ? "gene" : "sourire", vif: 0.8, parties: ["cou"]});
	G = tendre(G, 1, [-0.8, 2.85, -2.5]); G = tendre(G, -1, [-0.95, 2.82, -1.45]);
	F = tendre(F, -1, [0.8, 2.85, -1.45]); F = tendre(F, 1, [0.95, 2.82, -2.55]);
	return {G, F};
};
// ---- 6b : Hugo redresse la photo
const A6 = (t: number, d: number) => {
	const k = lis(k01(d, 0.05, 0.6));
	const H = hugo(t, {pos: [8.5, 0, -7.5], lacet: -66, a: {cou: [4, -10, 0]}, expr: "tendre", vif: 0.5, parties: ["cou"], regard: [0.3, 0]});
	return tendre(H, -1, mv([7.9, 2.9, -7.6], [7.42, 3.55, -8.72], k));
};
// ---- 13a : Hugo retourne un pancake
const A13 = (t: number, d: number) => {
	const sa = k01(d, 0.35, 1.05), j = sin(PI * k01(d, 0.2, 0.7)) * 0.28;
	let H = hugo(t, {pos: [-5.95, 0, -6.35], lacet: 100, a: {cou: [10 - 14 * sin(PI * sa), 0, 0], brasD: [10, 10, 30]}, expr: "calme", vif: 0.8, parties: ["cou"]});
	H = tendre(H, 1, [-4.45, 3.7 + j, -6.95]);
	return {H, saut: sa >= 1 ? 0 : sa};
};
// ---- 13c : Lila pliée de rire à table
const A13c = (t: number, d: number) => {
	const r = sin(t * 15);
	return lila(t, sec(2, 20, 12, 40) - d * 60, {pos: [3, -0.02, -3.7], lacet: 0, a: {...ASSIS, taille: [14 + r * 9, sin(t * 4) * 5, 0], cou: [-6 - r * 8, 0, sin(t * 5) * 8], brasD: [40 + r * 8, 4, 100], brasG: [16, 10, 30]}, expr: "rire", vif: 0.4, parties: ["cou"]}, LILA_PYJAMA);
};
// ---- 19 : Hugo se lève, se dégage
const A19a = (t: number, d: number) => {
	const k = lis(k01(d, 0.45, 1.25));
	const H = hugo(t, {pos: [mx(-0.1, -1.3, k), mx(-0.05, 0, k), mx(-1, -0.6, k)], lacet: mx(90, 2, k), a: {jambeD: mx(-88, 0, k), jambeG: mx(-88, 0, k), taille: [mx(0, 8, k), 0, 0], cou: [mx(0, 18, k), 0, 0], brasD: [mx(24, 6, k), 6, mx(40, 10, k)], brasG: [mx(24, 6, k), 6, mx(40, 10, k)]}, expr: "triste", vif: 0.7, parties: ["cou"]});
	const xl = mx(5.4, 3.5, lis(k01(d, 0, 1.1))), m = marche(t);
	let Li = lila(t, sec(2, 9, 12, 5) - d, {pos: [xl, 0, 0.2], lacet: -90, a: d < 1.1 ? {jambeD: m.jambeD, jambeG: m.jambeG} : {cou: [-6, 0, 6]}, expr: d > 1.0 ? "surpris" : "sourire", parties: ["cou"]}, LILA_PYJAMA);
	const P: V3 = [xl - 1.25, 2.15, 0.2];
	Li = tendre(Li, 1, [P[0] + 0.25, P[1] - 0.05, P[2] + 0.55]); Li = tendre(Li, -1, [P[0] + 0.25, P[1] - 0.05, P[2] - 0.55]);
	return {H, Li, P};
};
const A19b = (t: number, d: number) => {
	const k = lis(k01(d, 0.1, 1.2)), m = marche(t);
	const H = hugo(t, {pos: [mx(-0.9, -2.0, k), 0, mx(-0.5, -2.3, k)], lacet: -152, a: k < 0.98 ? {jambeD: m.jambeD, jambeG: m.jambeG, cou: [14, 0, 0]} : {cou: [14, 0, 0]}, expr: "triste", vif: 0.6, parties: ["cou"]});
	let Li = lila(t, sec(2, 9, 10, 0) - d, {pos: [mx(1.1, 0.6, k), 0, mx(0.7, -0.2, k)], lacet: -55, a: {cou: [-10, 18, 0]}, expr: d > 0.6 ? "malheureux" : "triste", vif: 0.6, parties: ["cou"]}, LILA_PYJAMA);
	const but = tete(H, -1.7);
	Li = tendre(Li, -1, [but[0] + 1.0, but[1], but[2] + 0.35]);
	return {H, Li};
};
// ---- 19d : la targette (plan taille, côté chambre)
const A19d = (t: number, d: number) => {
	const f = lis(k01(d, 0.2, 0.55));
	let H = hugo(t, {pos: [-0.85, 0, -1.2], lacet: 58, a: {cou: [12, 14, 0], brasD: [6, 8, 12]}, expr: "triste", vif: 0.6, parties: ["cou"]});
	H = tendre(H, 1, [mx(1.28, 0.78, f), 4.1, -0.62]);
	return {H, f};
};
// ---- 20a : toc-toc
const toc = (t: number) => {const a = M(20, "frappait") + 0.05; return Math.max(0, sin(PI * k01(t, a, a + 0.22))) + Math.max(0, sin(PI * k01(t, a + 0.34, a + 0.56)));};
const A20 = (t: number) => {
	let Li = lila(t, sec(2, 4, 40, 18) - (t - L(20)), {pos: [0.1, 0, 1.6], lacet: 208, a: {cou: [6, -8, 8], brasG: [8, 10, 10]}, expr: "triste", vif: 0.6, parties: ["cou"]}, LILA_PYJAMA);
	Li = tendre(Li, -1, [0.45, 2.05, 0.72 - 0.34 * toc(t)]);
	return Li;
};
// ---- 21a : de profil, joue sur la porte, peluche dans la main qui pend
const A21 = (t: number, d: number) => lila(t, sec(2, 4, 36, 2) - d, {pos: [-0.5, 0, 0.82], lacet: 96, a: {cou: [8, -8, -13], brasG: [6, 6, 10], brasD: [8, 16, 10]}, expr: "triste", vif: 0.6, parties: ["cou"], regard: [0.1, -0.2]}, {...LILA_PYJAMA, objetD: <group position={[0, -0.75, 0.2]}><Peluche p={[0, 0, 0]} s={0.8} /></group>} as Tenue4);
// ---- 22 : Hugo assis dos à la porte
const A22 = (t: number, d: number) => {
	const s = sin(t * 7) * (sin(t * 1.7) > 0 ? 1 : 0.2);
	let H = hugo(t, {pos: [-0.7, -1.55, -0.78], lacet: 180, a: {jambeD: [-138, 132, 0, 1], jambeG: [-138, 132, 0, 1], taille: [6 + s * 1.2, 0, 0], cou: [12 + s * 2, 0, 6], brasD: [60, -8, 50], brasG: [60, -8, 50], epaules: [0.2, 0.1 + 0.06 * s, 0]}, expr: "pleure", vif: 0.3, parties: ["cou"]});
	const HM = squelette4(propsVifDoux(argsAc(H))).torse, p = (x: number, y: number) => ar(new THREE.Vector3(x, y, 1.75).applyMatrix4(HM));
	H = tendre(H, 1, p(-0.25, 0.95)); H = tendre(H, -1, p(0.25, 0.55));
	return H;
};
// ---- 23 : Hugo sur la pointe des pieds, soulève son poignet ; Lila allongée (groupe basculé)
const LIT: V3 = [-4, 1.9, -5.35], G_LIT = mat(LIT, [-PI / 2 + 0.2, 0, 0]);
const lilaLit = (t: number, v: number, o: Partial<AcT> = {}) => lila(t, v, {pos: [0, 0, 0], lacet: 0, a: {brasG: [8, 28, 8], brasD: [4, 6, 6], cou: [4, 14, 0]}, expr: "endormi", vif: 0.25, parties: ["taille"], humeur: "calme", ...o}, LILA_PYJAMA);
const A23 = (t: number, d: number, v?: number) => {
	const k = lis(k01(d, 0, 1.3)), leve = lis(k01(d, 1.5, 2.3));
	const Li = lilaLit(t, v ?? sec(1, 18, 38, 37) + Math.max(0, L(24) - 0.15 - t), {a: {brasG: [8 + leve * 14, 28, 8 + leve * 6], brasD: [4, 6, 6], cou: [-4, -18, 0]}});
	const m = paume(Li, 1, G_LIT), P = new THREE.Vector3(0, 0, 0).applyMatrix4(m);
	const bob = k < 0.99 ? Math.abs(sin(d * 6)) * 0.16 : 0, ms = marche(d * 0.8), g = genoux(t);
	let H = hugo(t, {pos: [mx(2.6, -0.95, k), bob, mx(-6.0, P.z - 0.1, k)], lacet: -90, a: k < 0.99 ? {jambeD: ms.jambeD, jambeG: ms.jambeG, taille: [8, 0, 0], brasD: [20, 20, 40], cou: [6, 0, 0]} : {...g, taille: [12, 0, 0], brasD: [16, 14, 30], brasG: [60, 8, 30], cou: [-6, 18, 0]}, expr: "triste", vif: 0.5, parties: ["cou"]});
	const hp = va(H.pos as V3);
	H = tendre(H, 1, mv([hp.x - 0.9, 2.6, hp.z + 1.2], [P.x + 0.34, P.y - 0.12, P.z], lis(k01(d, 1.0, 1.55))));
	return {H, Li, P: ar(P)};
};

const jardin = (t: number) => <JardinMN t={t} />;
const derriere = (t: number) => <JardinMN t={t} derriere />;
const derriere2 = (t: number) => <JardinMN t={t} derriere />;
const PASSANTS_RUE: [number, number, number, number][] = [[0, -9, 3.0, 1], [1, -3, 4.4, -1], [2, 2.5, 2.2, 1], [3, 8, 4.6, -1], [4, 13, 3.4, 1], [6, 19, 4.4, -1], [7, -15, 4.6, 1], [5, 25, 2.6, -1], [9, -12, 1.6, 1], [10, -6, 1.8, -1], [11, 1, 4.2, -1], [12, 6, 1.4, 1], [13, 12, 2.0, -1], [14, 17, 3.0, 1]];
const rue2a = (t: number, d: number) => PASSANTS_RUE.map(([i, x, z, s]) => {const m = marche(t, i * 0.31); return passantAc(i, t, {pos: [x + s * d * 1.9, 0, z], lacet: s * 90, a: {jambeD: m.jambeD, jambeG: m.jambeG, brasD: m.brasD, brasG: [34, 6, 52], cou: [i % 3 ? 0 : 12, s * (i % 2 ? -20 : 14), 0]}, expr: i % 3 === 1 ? "sourire" : "neutre", parties: ["cou"]});});
/** Passant arrêté qui regarde son poignet (inserts 2b, 3a). */
const P2b = (t: number) => passantAc(0, t, {pos: [2, 0, 4], lacet: -12, a: {brasG: [8, 22, 4], cou: [16, -10, 0]}, vif: 0.6, parties: ["cou"]}, {texte: "41 A 12 J"});
const P3a = (t: number, d: number) => passantAc(2, t, {pos: [-1, 0, 4], lacet: 14, a: {brasG: [8, 22, 4], cou: [18, -12, 0]}, vif: 0.6, parties: ["cou"]}, {valeur: sec(12, 8, 41, 27) - 4 * d - 90 * d * d * d});
// ---- grand huit : wagon et ados
const uW = (d: number) => 0.075 + d * 0.085;
const adoAc = (i: number, t: number, o: Partial<AcT> = {}, jours?: number) => acteur(`Ado${i}`, jours === undefined ? ADOS[i] : avecMinuteur(ADOS[i], {texte: AJ(jours), y: YM} as Valeur), t, {pos: [i ? -0.82 : 0.82, -1.0, 0.95], a: {...ASSIS, brasD: [158 + sin(t * 13 + i) * 9, 14, 8], brasG: [158 + sin(t * 11 + i) * 9, 14, 8], cou: [-6, sin(t * 3 + i) * 10, sin(t * 5 + i) * 7]}, expr: i ? "choque" : "rire", vif: 0.5, parties: ["cou"], ...o});
const wagonG = (u: number) => {const v = voieHuit(u); return new THREE.Matrix4().compose(va(v.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(v.rx, v.ry, 0, "YXZ")), new THREE.Vector3(1, 1, 1));};

/** Insert de deux avant-bras posés côte à côte, cadrans vers la caméra et texte droit (monde : x = droite de l'image, −z = haut). Les bras
 *  arrivent du bas de l'image ; `y` local du poignet = vers l'épaule. */
const Avant: React.FC<{p: V3; s: number; texte: string; peau: string; manche: string; ry?: number}> = ({p, s: e, texte, peau, manche, ry = 0}) => (
	<group position={p} rotation={[0, ry, 0]} scale={e}>
		<group rotation={[0, PI, 0]}><group rotation={[-PI / 2, 0, 0]}>
			<Bx p={[0, 0.3, 0]} s={[0.98, 2.2, 0.98]} c={peau} r={0.14} />
			<Bx p={[0, -1.22, 0]} s={[1.06, 0.82, 0.9]} c={peau} r={0.24} />
			<Bx p={[0, 3.0, 0]} s={[1.16, 3.6, 1.16]} c={manche} r={0.16} /><Bx p={[0, 1.24, 0]} s={[1.24, 0.3, 1.24]} c={manche} r={0.1} />
			<MinuteurPoignet texte={texte} y={0} tourne={180} eclat={1.2} />
		</group></group>
	</group>);
/** Le plateau : planches de bois (jardin) ou nappe (restaurant). */
const Plateau: React.FC<{nappe?: boolean}> = ({nappe}) => <group>
	{nappe ? <><Bx p={[0, -0.25, 0]} s={[14, 0.5, 18]} c="#f4ead8" />{[-2.7, 2.7].map((x) => <Bx key={x} p={[x, 0.012, 0]} s={[0.22, 0.02, 18]} c="#b03a48" />)}</>
		: <><Bx p={[0, -0.45, 0]} s={[14, 0.5, 18]} c="#4a2e18" />{Array.from({length: 9}, (_, i) => <Bx key={i} p={[(i - 4) * 1.32, -0.25, 0]} s={[1.16, 0.5, 18]} c={["#a8743f", "#b9844e", "#9a6a38"][i % 3]} />)}</>}
</group>;
/** Main de Lila (autre bras) : arrive du bas droit, l'index tape le bord bas du cadran d'Hugo. */
const DoigtLila: React.FC<{d: number}> = ({d}) => {
	const tap = Math.abs(sin(d * 8));
	const bout: V3 = [-0.4, 1.78 + tap * 0.45, 0.42 + tap * 0.15], dos = va([2.6, 2.2, 3.9]);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dos.clone().sub(va(bout)).normalize());
	return <group position={bout} quaternion={q}>
		<Bx p={[0, 0, 0.3]} s={[0.22, 0.2, 0.6]} c={PEAU_LILA} r={0.09} /><Bx p={[0.04, -0.06, 0.85]} s={[0.56, 0.3, 0.6]} c={PEAU_LILA} r={0.13} />
		<Bx p={[0.04, -0.06, 2.3]} s={[0.56, 0.5, 2.4]} c={PEAU_LILA} r={0.12} /><Bx p={[0.04, -0.06, 4.2]} s={[0.66, 0.6, 1.5]} c="#f7e28a" r={0.1} />
	</group>;
};
const hms = (s: number) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), Math.floor(s % 60)].map((v) => String(v).padStart(2, "0")).join(":");
const vueInsert = (D: number): Vue => ({de: [0, 0.5 + D * 0.96, D * 0.27 + 0.45], vers: [0, 0.5, 0.45], up: [0, 0, -1], fov: 30, flou: 0.8, near: 2});
const insert11b = (d: number) => <><Plateau /><Avant p={[-0.78, 0.75, 0]} s={1.34} texte="68 A 114 J" peau={PEAU_HUGO} manche="#1f5a3e" ry={-0.06} />
	<Avant p={[0.82, 0.6, 0.22]} s={1.05} texte={formatMinuteur(sec(2, 15, 3, 9) - d)} peau={PEAU_LILA} manche="#8ecbf2" ry={0.06} /><DoigtLila d={d} /></>;
const insert4d = (d: number) => <><Plateau nappe /><Avant p={[-0.8, 0.7, 0]} s={1.24} texte={`47 A 301 J ${hms(Math.max(0, 80000 - d * 21000))}`} peau="#d8a078" manche="#2f4c86" ry={-0.12} />
	<Avant p={[0.8, 0.62, 0.1]} s={1.15} texte={`52 A 6 J ${hms(Math.max(0, 82000 - d * 26000))}`} peau="#f2cdb4" manche="#c4405a" ry={0.12} /></>;
const ado4b = (t: number, d: number) => {
	const s = 80000 - d * 140, hms = [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
	return acteur("Ado0", avecMinuteur(ADOS[0], {texte: `55 A 80 J ${hms}`, y: YM} as Valeur), t, {pos: [0, 0, 4], a: {...ASSIS, brasG: montre, brasD: [150, 16, 10]}, expr: "rire", vif: 0.5, parties: ["cou"]});
};
const A10a = (t: number, d: number) => {
	const k = lis(k01(d, 0.12, 0.5)), sec2 = sin(Math.max(0, d - 0.55) * 10) * 15 * k01(d, 0.55, 0.65);
	const f = acteur("Medecin", k01(d, 0.1, 0.11) < 1 ? MEDECIN : MEDECIN_SANS, t, {pos: [0, -0.5, -6], a: {...ASSIS, cou: [10, sec2, 0], brasD: [30, 10, 60], brasG: [30, 10, 60]}, expr: "triste", vif: 0.4, parties: ["taille"]});
	const c = tete(f);
	return tendre(f, -1, mv([c[0] - 0.75, c[1] - 0.15, c[2] + 0.75], [c[0] - 1.35, c[1] - 1.55, c[2] + 1.15], k));
};
/** Gros plan des yeux, dans l'axe du visage. */
const deFace = (f: AcT, D: number, fov: number, dy = 0): Vue => {
	const m = squelette4(propsVifDoux(argsAc(f))).tete, c = new THREE.Vector3().setFromMatrixPosition(m);
	const n = new THREE.Vector3(0, 0, 1).transformDirection(m), u = new THREE.Vector3(0, 1, 0).transformDirection(m);
	c.addScaledVector(u, dy);
	return {de: ar(c.clone().addScaledVector(n, D)), vers: ar(c), fov, flou: 3, up: ar(u)};
};

/** Le minuteur vu à hauteur, bras le long du corps : la rue reste derrière. */
const vueRue = (f: AcT, D: number): Vue => {
	const m = paume(f, 1), c = new THREE.Vector3(0, YM, 0.668).applyMatrix4(m), n = new THREE.Vector3(0, 0, 1).transformDirection(m);
	return {de: ar(c.clone().addScaledVector(n, D).add(new THREE.Vector3(0.9, 0.9, 0))), vers: ar(c), fov: 30, flou: 3.2, near: 0.3};
};

const PLANS: Plan[] = [
	// ======================================== 1
	{n: "1a", t: 0, ecl: "interieur", vue: cam1a, lieu: (t) => <SalonMN t={t} />,
		jeu: (t, d) => {const {H, Li} = A1a(t, d); return <><Ac {...H} extraMainG={undefined} /><Ac {...Li} /><pointLight position={ar(cadranDe(Li).C.add(new THREE.Vector3(0, 0.7, -0.6)))} color="#ff2a20" intensity={2.2} distance={2.6} /></>;}, sujets: (t, d) => [tete(A1a(t, d).Li), tete(A1a(t, d).H)], st: 1420},
	{n: "1b", t: M(1, "son") - 0.12, ecl: "interieur", vue: (t, d, dur) => insMin(A1b(t, d + 2).Li, d / dur, {d: 3.9, pas: 0.6, cote: 0.3, haut: -0.1, fov: 30, coupe: 0.55}), lieu: (t) => <SalonMN t={t} />,
		jeu: (t, d) => {const {H, Li} = CALIN(t, d + 2, C1, 24, sec(2, 21, 14, 2) - d * d * 22 - d * 8, false); return <><Ac {...H} /><Ac {...Li} /></>;}, st: 1330},
	// ======================================== 2
	{n: "2a", t: L(2) - 0.08, ecl: "jardin", vue: gl([-6, 5.8, 8.9], [-0.5, 5.6, 8.7], [-1.5, 3.0, 1.5], [3.5, 3.0, 1.5], {fov: 66, flou: 0.8}), lieu: (t) => <RueMN t={t} />,
		jeu: (t, d) => rue2a(t, d).map((a) => <Ac key={a.nom} {...a} />), sujets: () => [[-1, 3.8, 4], [5, 3.8, 4]], rayon: 5, st: 1330},
	{n: "2b", t: M(2, "Il") - 0.06, ecl: "jardin", vue: (t, d, dur) => vueRue(P2b(t), 6.2 - 1.3 * d / dur), lieu: (t) => <RueMN t={t} />,
		jeu: (t) => <Ac {...P2b(t)} />, st: 1330},
	// ======================================== 3
	{n: "3a", t: L(3) - 0.08, ecl: "jardin", vue: (t, d, dur) => vueRue(P3a(t, d), 5.8 - 1.0 * d / dur), coup: M(3, "vite") - 0.05, lieu: (t) => <RueMN t={t} />,
		jeu: (t, d) => <Ac {...P3a(t, d)} />, st: 1330},
	// ======================================== 4
	{n: "4a", t: L(4) - 0.08, ecl: "foraine", vue: (t, d) => {
			const v = voieHuit(uW(d + 0.22)), p = va(v.p), f = new THREE.Vector3(sin(v.ry), 0, cos(v.ry));
			const w = va(voieHuit(uW(d)).p), de = p.clone().addScaledVector(f, 5.6).add(new THREE.Vector3(0, 6.6, 0));
			return {de: ar(de), vers: [w.x, w.y + 1.7, w.z], fov: 40, flou: 1.2, penche: sin(d * 3) * 4};
		}, lieu: (t, d) => <ForaineMN t={t} u={uW(d)}>{[0, 1].map((i) => <group key={i} scale={0.62} position={[i ? -0.82 : 0.82, 1.15, 0.95]}><Ac {...adoAc(i, t, {pos: [0, -0.6, 0], expr: "cri", ouverts: true, a: {...ASSIS, brasD: [52 + sin(t * 13 + i) * 6, 14, 24], brasG: [52 + sin(t * 11 + i) * 6, 14, 24], cou: [-10, sin(t * 3 + i) * 8, sin(t * 5 + i) * 6]}})} /></group>)}</ForaineMN>,
		sujets: (t, d) => {const v = voieHuit(uW(d)).p; return [[v[0], v[1] + 1.8, v[2]]];}, st: 1360},
	{n: "4b", t: M(4, "perdent") - 0.08, ecl: "foraine", vue: (t, d, dur) => insMin(ado4b(t, d), d / dur, {d: 6.4, pas: 1.0}), lieu: (t, d) => <ForaineMN t={t} u={uW(1.6 + d)} />,
		jeu: (t, d) => <Ac {...ado4b(t, d)} />, st: 1360},
	{n: "4c", t: L(4) + (M(4, "Les", 1) - L(4)) - 0.1, ecl: "restaurant", vue: gl([0.5, 4.8, 8.6], [0.2, 4.6, 7.6], [0, 3.75, -2], [0, 3.8, -2], {fov: 47, flou: 1.6}), lieu: (t) => <RestaurantMN t={t} />,
		jeu: (t, d) => {const {G, F} = A4c(t, d); return <><Ac {...G} pos={[-1.55, -0.5, -2]} lacet={55} joues expr="tendre" /><Ac {...F} pos={[1.55, -0.5, -2]} lacet={-55} joues expr="tendre" /></>;}, sujets: () => [[-1.8, 3.9, -2], [1.8, 3.9, -2]], st: 1360},
	{n: "4d", t: M(4, "perdent", 1) - 0.1, ecl: "restaurant", vue: (t, d, dur) => vueInsert(11.9 - 0.5 * d / dur), lieu: (t, d) => insert4d(d),
		sujets: () => [[0, 0.6, 0]], coup: M(4, "heures"), st: 1560},
	// ======================================== 5
	{n: "5a", t: L(5) - 0.08, ecl: "jardin", vue: gl([2.6, 4.6, 14], [0.9, 4.2, 11], [0, 3.5, 0.3], [0, 3.4, 0.3], {fov: 36, flou: 2}), lieu: derriere2,
		jeu: (t, d) => {const {A, B} = A5(t, d); const a = posPaume(A, 1), b = posPaume(B, 1); return <><Ac {...A} /><Ac {...B} /><DonDore de={ar(a)} vers={ar(b)} t={t} k={lis(k01(d, 0.7, 1.4))} /></>;}, sujets: () => [[-1.6, 4.2, 0], [1.6, 4.2, 0]], coup: M(5, "tout"), st: 1360},
	{n: "5b", t: M(5, "Mais") - 0.08, ecl: "jardin", vue: (t, d, dur) => insMin(A5(t, 3).A, d / dur, {d: 4.0, pas: 0.5, cote: -0.55, fov: 32}), coup: M(5, "tout"), lieu: derriere2,
		jeu: (t, d) => {const {A, B} = A5(t, d + 3); return <><Ac {...A} /><Ac {...B} /><DonDore de={ar(posPaume(A, 1))} vers={ar(posPaume(B, 1))} t={t} lumiere={3} /></>;}, st: 1360},
	{n: "5c", t: M(5, "D'un") - 0.05, ecl: "jardin", vue: (t, d, dur) => insMin(A5(t, 3).B, d / dur, {d: 4.0, pas: 0.5, cote: 0.2, haut: -0.45, fov: 28}), coup: M(5, "coup"), lieu: derriere2,
		jeu: (t, d) => {const {A, B} = A5(t, d + 3); return <><Ac {...A} /><Ac {...B} /><DonDore de={ar(posPaume(A, 1))} vers={ar(posPaume(B, 1))} t={t} lumiere={3} /></>;}, st: 1360},
	// ======================================== 6
	{n: "6a", t: L(6) - 0.1, ecl: "interieur", vue: gl([7.6, 5.0, -1.6], [6.9, 4.8, -4.6], [6.5, 4.35, -8.8], [6.5, 4.35, -8.8], {fov: 30, flou: 3}), lieu: (t) => <SalonMN t={t} penchePhoto={0.17} />,
		sujets: () => [[6.5, 4.4, -8.4]], rayon: 2, st: 1360},
	{n: "6b", t: M(6, "le", 0) - 0.1, ecl: "interieur", vue: gl([7.5, 6.4, 0.2], [7.45, 6.1, -0.6], [7.45, 3.2, -8.1], [7.45, 3.3, -8.1], {fov: 50, flou: 1.8}), lieu: (t, d) => <SalonMN t={t} penchePhoto={0.17 * (1 - lis(k01(d, 0.65, 1.25)))} />,
		jeu: (t, d) => <Ac {...A6(t, d)} />, sujets: () => [[8.4, 4.5, -7.5]], st: 1400},
	// ======================================== 7
	{n: "7a", t: L(7) - 0.08, ecl: "jardin", vue: gl([1.6, 5.0, 17], [0.6, 4.7, 13], [0, 3.7, 3], [0, 3.9, 3], {fov: 34, flou: 3}), lieu: derriere,
		jeu: (t) => <Ac {...hugo(t, {pos: [0, 0, 3], lacet: 4, a: {brasG: t > M(7, "Mon") - 0.25 ? [30 * lis(k01(t, M(7, "Mon") - 0.25, M(7, "Mon") + 0.15)), 4, 8 + 50 * lis(k01(t, M(7, "Mon") - 0.25, M(7, "Mon") + 0.15))] : [3, 3, 8], brasD: [4, 6, 10]}, expr: [[0, "sourire"], [M(7, "Mon") - 0.3, "neutre"]]})} />, sujets: () => [[0, 4.4, 3]], st: 1340},
	{n: "7b", t: M(7, "affichait") - 0.1, ecl: "jardin", vue: (t, d, dur) => insMin(hugo(t, {pos: [0, 0, 3], lacet: 4, a: {brasG: montre}}), d / dur, {d: 5.6, pas: 1.0}), coup: M(7, "soixante-huit"), lieu: derriere,
		jeu: (t) => <Ac {...hugo(t, {pos: [0, 0, 3], lacet: 4, a: {brasG: montre}})} />, st: 1340},
	// ======================================== 8
	{n: "8a", t: L(8) - 0.08, ecl: "jardin", vue: (t, d) => {const x = -5 + d * 3.4; return {de: [x + 4.6, 4.2, 14.5 - d], vers: [x + 0.7, 2.7, 2.6], fov: 36, flou: 2.4};}, lieu: jardin,
		jeu: (t, d) => {const x = -5 + d * 3.4; return <><Ac {...A8a(t, d)} /><Papillon p={[x + 2.1 + sin(t * 5) * 0.25, 4.0 + sin(t * 7) * 0.35, 2.7]} t={t} ry={0.4} /></>;}, sujets: (t, d) => [tete(A8a(t, d))], st: 1360},
	{n: "8b", t: M(8, "Son") - 0.08, ecl: "jardin", vue: (t, d, dur) => insMin(lila(t, sec(2, 23, 59, 58) - d, {pos: [1, 0, 2.5], lacet: 12, a: {brasG: montre}}), d / dur, {d: 5.8, pas: 1.1}), coup: M(8, "trois"), lieu: jardin,
		jeu: (t, d) => <Ac {...lila(t, sec(2, 23, 59, 58) - d, {pos: [1, 0, 2.5], lacet: 12, a: {brasG: montre}, expr: "joie"})} />, st: 1340},
	// ======================================== 9
	{n: "9a", t: L(9) - 0.2, ecl: "nuitCuisine", vue: gl([3.0, 6.8, 7.4], [1.6, 6.4, 5.4], [-2, 3.9, -4], [-2, 3.9, -4], {fov: 40, flou: 2.2}), lieu: (t) => <CuisineMN t={t} nuit lampe={34} />,
		jeu: (t) => {const s = sin(t * 13) * (sin(t * 2.6) > -0.2 ? 1 : 0.1); return <Ac {...acteur("Maman", MAMAN, t, {pos: [-2, 0, -4.2], lacet: 188, a: {cou: [24 + s * 2, 0, 6], taille: [9 + s * 2, 0, 0], epaules: [0.1, 0.16 * Math.max(0, s), 0], brasD: [46, -8, 100], brasG: [14, 6, 30]}, expr: "triste", vif: 0.5, parties: ["cou"]})} />;}, sujets: () => [[-2, 4.6, -4]], st: 1360},
	{n: "9b", t: M(9, "quand") - 0.1, ecl: "nuitBleue", vue: gl([-0.6, 6.4, 5.6], [2.2, 7.0, 3.6], [8.9, 6.8, 1.0], [8.9, 7.0, 1.0], {fov: 34, flou: 2}), lieu: (t) => <CuisineMN t={t} nuit lampe={8} />,
		jeu: (t) => <><pointLight position={[4.6, 8.6, 3.2]} color="#b4c4ff" intensity={34} distance={14} /><Ac {...hugo(t, {pos: [8.98, 3.0, 1.0], lacet: -86, a: {brasD: [44, -4, 46], brasG: [44, -4, 46], cou: [14, 6, 4]}, expr: "triste", vif: 0.6, parties: ["cou"]})} /></>, sujets: () => [[8.4, 7.5, 1]], st: 1380},
	{n: "9c", t: M(9, "dormait") - 0.12, ecl: "nuitBleue", vue: gl([4.6, 7.62, 1.45], [5.5, 7.62, 1.4], [8.9, 7.55, 1.0], [8.9, 7.55, 1.0], {fov: 20, flou: 3.5}), lieu: (t) => <CuisineMN t={t} nuit lampe={8} />,
		jeu: (t) => <><pointLight position={[5.2, 8.4, 2.2]} color="#b4c4ff" intensity={15} distance={12} /><Ac {...hugo(t, {pos: [8.98, 3.0, 1.0], lacet: -86, a: {brasD: [44, -4, 46], brasG: [44, -4, 46], cou: [8, 0, 4]}, ouverts: true, expr: "malheureux", vif: 0.6, parties: ["cou"]})} /></>, sujets: () => [[8.4, 7.6, 1]], st: 330},
	// ======================================== 10
	{n: "10a", t: L(10) - 0.1, ecl: "cabinet", vue: gros([0, 4.35, -6], 8, 9, {fov: 30, pas: 1.0}), lieu: (t) => <CabinetMN t={t} />,
		jeu: (t, d) => <Ac {...A10a(t, d)} />, sujets: () => [[0, 4.2, -6]], st: 1400},
	{n: "10b", t: M(10, "qu'il") - 0.05, ecl: "cabinet", vue: gl([-7.6, 6.2, 3.6], [-6.7, 5.9, 2.6], [0, 3.8, -6], [0, 3.9, -6], {fov: 32, flou: 2}), lieu: (t) => <CabinetMN t={t} />,
		jeu: (t, d) => {const sec2 = sin(d * 7.5) * 16 * lis(k01(d, 0.15, 0.5)) * (1 - lis(k01(d, 1.4, 1.9))); return <Ac {...acteur("Medecin", MEDECIN_SANS, t, {pos: [0, -0.5, -6], a: {...ASSIS, cou: [12, sec2, 0], brasD: [20, -30, 70], brasG: [30, 10, 60]}, expr: "triste", vif: 0.4, parties: ["taille"]})} />;}, sujets: () => [[0, 4.2, -6]], st: 1420},
	{n: "10c", t: M(10, "Les") - 0.12, ecl: "cabinet", vue: gl([0.4, 3.7, -9.7], [0.15, 3.6, -9.2], [0, 2.55, 0.5], [0, 2.6, 0.5], {fov: 46, flou: 0.8}), lieu: (t) => <CabinetMN t={t} ecart={1.6} bureau={false} />,
		jeu: (t) => {const s = sin(t * 5.4) * 20;
			return <><Ac {...acteur("Maman", MAMAN, t, {pos: [1.6, -0.55, 0.6], lacet: 180, a: {...ASSIS, brasD: [16, 2, 40], brasG: [16, 2, 40], cou: [10, 0, -5]}, expr: "triste", vif: 0.6, parties: ["cou"]})} />
				<group position={[1.6, 1.75, -0.75]} rotation={[0, PI, 0]}><group scale={1.35}><SacMain c="#7a5a78" /></group></group>
				<Ac {...lila(t, sec(2, 22, 10, 30) - (t - L(10)), {pos: [-1.6, -0.05, 0.6], lacet: 180, a: {...ASSIS, jambeD: [-88 + s, 40 + s], jambeG: [-88 - s, 40 - s], cou: [0, 14, sin(t * 2) * 6]}, expr: "sourire", parties: ["cou"]})} /></>;}, sujets: () => [[-1.35, 3.2, 0.3], [1.35, 3.9, 0.3]], st: 1420},
	// ======================================== 11
	{n: "11a", t: L(11) - 0.1, ecl: "jardin", vue: gl([0.4, 4.6, 16], [0, 4.2, 14], [0.1, 2.75, 1.8], [0.1, 2.85, 1.8], {fov: 41, flou: 2.6}), lieu: derriere,
		jeu: (t, d) => {const {H, Li} = A11(t, d, 0); return <><Ac {...H} /><Ac {...Li} /></>;}, sujets: (t, d) => {const a = A11(t, d, 0); return [tete(a.H), tete(a.Li)];}, st: 1380},
	{n: "11b", t: M(11, "les") - 0.1, ecl: "jardin", vue: (t, d, dur) => vueInsert(11.6 - 0.5 * d / dur), lieu: (t, d) => insert11b(d),
		sujets: () => [[0, 0.6, 0]], st: 1520},
	{n: "11c", t: M(11, "Elle") - 0.08, ecl: "jardin", vue: gl([1.4, 4.7, 14.6], [0.6, 4.5, 13], [0.0, 2.9, 2.0], [0.0, 2.9, 2.0], {fov: 41, flou: 2.6}), lieu: derriere,
		jeu: (t, d) => {const {H, Li} = A11(t, d, 1); return <><Ac {...H} /><Ac {...Li} /></>;}, sujets: (t, d) => {const a = A11(t, d, 1); return [tete(a.H), tete(a.Li)];}, st: 1380},
	{n: "11d", t: M(11, "parce") - 0.1, ecl: "jardin", vue: (t, d, dur) => gros(tete(A11(t, d, 0).Li, -0.1), -8, 7.6, {fov: 28, pas: 0.9})(t, d, dur), lieu: derriere,
		jeu: (t, d) => {const {H, Li} = A11(t, d, 0); return <><Ac {...H} /><Ac {...Li} expr="joie" a={{...Li.a, taille: [-4, 0, 0], cou: [-10, -8, 5]}} /></>;}, sujets: (t, d) => [tete(A11(t, d, 0).Li)], rayon: 2, st: 1420},
	// ======================================== 12 : très gros plan des yeux
	{n: "12a", t: L(12) - 0.1, ecl: "jardin", vue: (t, d, dur) => gros(tete(hugo(t, {pos: [0, 0, 3]}), -0.02), 6, 4.6, {fov: 22, pas: 0.5, dy: 0.0, flou: 3})(t, d, dur), coup: M(12, "truc") - 0.05, lieu: derriere,
		jeu: (t) => <Ac {...hugo(t, {pos: [0, 0, 3], lacet: 4, expr: [[0, "neutre"], [M(12, "remarqué") - 0.1, "determine"]], ouverts: true, a: {cou: [6, 0, 0]}, vif: 0.4, parties: ["taille"]})} />, sujets: () => [[0, 4.6, 3]], rayon: 2, st: 330},
	// ======================================== 13
	{n: "13a", t: L(13) - 0.1, ecl: "interieur", vue: gl([0.0, 10.6, -3.4], [-0.8, 10.0, -4.0], [-4.8, 3.9, -7.3], [-4.8, 3.9, -7.3], {fov: 45, flou: 1.6}), lieu: (t, d) => <CuisineMN t={t} saut={A13(t, d).saut} />,
		jeu: (t, d) => <Ac {...A13(t, d).H} />, sujets: () => [[-5.8, 4.5, -6.4]], st: 1400},
	{n: "13b", t: M(13, "en") - 0.1, ecl: "interieur", vue: gl([3.2, 8.6, 3.2], [3.0, 7.2, 1.7], [3, 2.7, -1], [3, 2.7, -1], {fov: 28, flou: 2}), lieu: (t) => <CuisineMN t={t} />,
		jeu: () => <group position={[3, 2.63, -1]}><Pancakes s={0.95} /></group>, sujets: () => [[3, 3, -1]], rayon: 2, st: 1400},
	{n: "13c", t: M(13, "Elle") - 0.1, ecl: "interieur", vue: gl([1.0, 7.0, 6.4], [1.8, 6.2, 4.6], [3, 3.1, -3.2], [3, 3.15, -3.2], {fov: 32, flou: 2.6}), lieu: (t) => <CuisineMN t={t} />,
		jeu: (t, d) => <><Ac {...A13c(t, d)} /><group position={[3, 2.63, -1]}><Pancakes s={0.95} /></group></>, sujets: (t, d) => [tete(A13c(t, d))], st: 1420},
	// ======================================== 14
	{n: "14a", t: L(14) - 0.1, ecl: "interieur", vue: (t, d, dur) => insMin(lila(t, 0, {pos: [3, -0.02, -3.7], a: {...ASSIS, brasG: [34, 4, 70]}}, LILA_PYJAMA), d / dur, {d: 5.6, pas: 1.0}), coup: M(14, "Vite") - 0.05, lieu: (t) => <CuisineMN t={t} />,
		jeu: (t, d) => <Ac {...lila(t, sec(2, 20, 9, 12) - d * 60 - d * d * d * 900, {pos: [3, -0.02, -3.7], a: {...ASSIS, brasG: [34, 4, 70]}, expr: "rire", vif: 0.3, parties: ["cou"]}, LILA_PYJAMA)} />, st: 1340},
	// ======================================== 15
	{n: "15a", t: L(15) - 0.1, ecl: "jardin", vue: (t, d) => {const x = -3.4 + d * 2.2; return {de: [x + 6.6 - d * 0.4, 3.8, 16.2 - d * 0.6], vers: [x - 1.0, 4.3, 3], fov: 36, flou: 2.2};}, lieu: derriere,
		jeu: (t, d) => {const {H, Li} = A15(t, d); return <><Ac {...H} /><Ac {...Li} /></>;}, sujets: (t, d) => {const a = A15(t, d); return [tete(a.H), tete(a.Li)];}, st: 1400},
	{n: "15b", t: M(15, "il") - 0.1, ecl: "jardin", vue: (t, d, dur) => insMin(lila(t, 0, {pos: [1.6, 0, 3], lacet: 14, a: {brasG: montre}}), d / dur, {d: 5.6, pas: 0.9}), lieu: derriere,
		jeu: (t, d) => <Ac {...lila(t, sec(2, 17, 40, 8) - d * 500, {pos: [1.6, 0, 3], lacet: 14, a: {brasG: montre}, expr: "rire"})} />, st: 1340},
	// ======================================== 16
	{n: "16a", t: L(16) - 0.1, ecl: "chambreSoir", vue: (t, d, dur) => {const {H, Li} = A16(t, d); const v = camCalin(H, Li, [0.6, 0, -1.8], -20, lis(cl(d / dur, 0, 1)) * 0.6); return {...v, fov: (v.fov ?? 34) + 5};}, lieu: (t) => <ChambreLilaMN t={t} soir />,
		jeu: (t, d) => {const {H, Li} = A16(t, d); return <><Ac {...H} extraMainG={undefined} /><Ac {...Li} /><pointLight position={[-2.2, 5.5, 1.5]} color="#ffb060" intensity={55} distance={16} /></>;}, sujets: (t, d) => [tete(A16(t, d).Li), tete(A16(t, d).H)], st: 1420},
	{n: "16b", t: M(16, "il") - 0.1, ecl: "chambreSoir", vue: (t, d, dur) => insMin(A16(t, d + 3).Li, d / dur, {d: 3.9, pas: 0.6, cote: 0.3, haut: -0.1, fov: 30, coupe: 0.55}), coup: M(16, "baissait"), lieu: (t) => <ChambreLilaMN t={t} soir />,
		jeu: (t, d) => {const {H, Li} = CALIN(t, d + 3, [0.6, 0, -1.8], -20, sec(2, 13, 39, 35) - d * d * 22 - d * 8, true); return <><Ac {...H} /><Ac {...Li} /></>;}, st: 1340},
	// ======================================== 17 : Hugo seul, assis sur son lit, plongée
	{n: "17a", t: L(17) - 0.1, ecl: "nuitBleue", vue: gl([-3.4, 8.2, -1.4], [-4.6, 7.6, -3.6], [-6.4, 3.7, -8.7], [-6.4, 3.8, -8.7], {fov: 36, flou: 1.6}), lieu: (t) => <CouloirMN t={t} />,
		jeu: (t) => <Ac {...A17(t)} />, sujets: () => [[-6.4, 4.6, -9]], st: 1420},
	// ======================================== 18 : visage vide
	{n: "18a", t: L(18) - 0.1, ecl: "nuitBleue", vue: (t, d, dur) => gros([-6.4, 5.38, -9.05], 10, 5.4, {fov: 24, pas: 0.45, dy: 0.05, flou: 3.5})(t, d, dur), coup: M(18, "tuer"), lieu: (t) => <CouloirMN t={t} />,
		jeu: (t) => <Ac {...hugo(t, {pos: [-6.4, 0.85, -9.3], lacet: 8, a: {jambeD: [-86, 10], jambeG: [-86, 10], cou: [5, 0, 0]}, ouverts: true, expr: "triste", vif: 0.25, parties: ["taille"], regard: [0, 0]})} />, sujets: () => [[-6.4, 5.4, -9]], rayon: 2, st: 330},
	// ======================================== 19
	{n: "19a", t: L(19) - 0.1, ecl: "interieur", vue: gl([1.0, 6.6, 9.8], [1.0, 6.2, 9.2], [1.1, 3.0, -0.3], [1.0, 3.1, -0.3], {fov: 62, flou: 1.0}), lieu: (t) => <CuisineMN t={t} />,
		jeu: (t, d) => {const {H, Li, P} = A19a(t, d); return <><Ac {...H} /><Ac {...Li} /><group position={P}><Pancakes s={0.42} /></group></>;}, sujets: (t, d) => {const a = A19a(t, d); return [tete(a.H), tete(a.Li)];}, st: 1400},
	{n: "19b", t: M(19, "Plus", 1) - 0.1, ecl: "jardin", vue: gl([-3.6, 4.6, 11.8], [-3.2, 4.3, 10.6], [-0.3, 3.0, -0.3], [-0.5, 3.0, -0.6], {fov: 40, flou: 2.2}), lieu: derriere,
		jeu: (t, d) => {const {H, Li} = A19b(t, d); return <><Ac {...H} /><Ac {...Li} /></>;}, sujets: (t, d) => {const a = A19b(t, d); return [tete(a.H), tete(a.Li)];}, st: 1400},
	{n: "19c", t: M(19, "J'ai") - 0.12, ecl: "nuitBleue", vue: gl([-5.0, 5.8, -9.4], [-3.8, 5.4, -7.6], [0, 3.8, 0], [0, 3.8, 0], {fov: 48, flou: 1.6}), lieu: (t, d) => <CouloirMN t={t} ouverte={1 - lis(k01(d, 0, 0.55))} targette={0} />,
		jeu: (t) => <Ac {...hugo(t, {pos: [-0.6, 0, -2.4], lacet: 214, a: {cou: [14, 10, 0], brasG: [-30, 14, 20]}, expr: "triste", vif: 0.7, parties: ["cou"]})} />, sujets: () => [[-0.5, 4.4, -2.4]], st: 1420},
	{n: "19d", t: M(19, "porte") + 0.02, ecl: "nuitBleue", vue: gl([6.0, 6.0, -4.4], [5.4, 5.7, -4.0], [0.7, 4.0, -0.7], [0.75, 4.0, -0.7], {fov: 32, flou: 1.6}), lieu: (t, d) => <CouloirMN t={t} targette={A19d(t, d).f} />,
		jeu: (t, d) => <Ac {...A19d(t, d).H} />, sujets: () => [[-0.3, 4.4, -1.6]], st: 1420},
	// ======================================== 20
	{n: "20a", t: L(20) - 0.14, ecl: "nuitBleue", vue: gl([-5.2, 4.3, 0.75], [-4.4, 4.0, 0.7], [0.1, 2.75, 0.95], [0.1, 2.85, 0.95], {fov: 40, flou: 2}), lieu: (t) => <CouloirMN t={t} />,
		jeu: (t) => <Ac {...A20(t)} />, sujets: () => [[0.1, 3.4, 1.5]], st: 1400},
	// ======================================== 21
	{n: "21a", t: L(21) - 0.1, ecl: "nuitBleue", vue: (t, d, dur) => {const c = tete(A21(t, d), -0.95), k = d / dur; return {de: [mx(5.4, 4.4, k), c[1] + 0.4, mx(4.4, 3.8, k)], vers: c, fov: 36, flou: 2.6};}, lieu: (t) => <CouloirMN t={t} />,
		jeu: (t, d) => <Ac {...A21(t, d)} />, sujets: (t, d) => [tete(A21(t, d))], rayon: 2.4, st: 1420},
	{n: "21b", t: M(21, "fâché") - 0.1, ecl: "nuitBleue", vue: (t, d, dur) => deFace(A21(t, d + 1.2), 4.6 - 0.5 * d / dur, 17, 0.06), lieu: (t) => <CouloirMN t={t} />,
		jeu: (t, d) => <Ac {...A21(t, d + 1.2)} />, sujets: (t, d) => [tete(A21(t, d + 1.2))], rayon: 2, st: 1430},
	// ======================================== 22
	{n: "22a", t: L(22) - 0.2, ecl: "nuitBleue", vue: gl([-4.6, 3.2, -9.8], [-3.6, 2.9, -8.0], [-0.6, 2.1, -1.0], [-0.6, 2.2, -1.0], {fov: 38, flou: 1.4}), lieu: (t) => <><CouloirMN t={t} targette={1} /><OmbrePieds t={t} /></>,
		jeu: (t, d) => <Ac {...A22(t, d)} />, sujets: () => [[-0.7, 3, -1]], st: 1420},
	{n: "22b", t: M(22, "en") - 0.1, ecl: "nuitBleue", vue: (t, d, dur) => gros(tete(A22(t, d), -0.1), 196, 6.2, {fov: 28, pas: 0.8, dy: 0.1})(t, d, dur), lieu: (t) => <><CouloirMN t={t} targette={1} /><OmbrePieds t={t} /></>,
		jeu: (t, d) => <Ac {...A22(t, d)} />, sujets: (t, d) => [tete(A22(t, d))], rayon: 2, st: 1440},
	{n: "22c", t: M(22, "Et") - 0.1, ecl: "nuitBleue", vue: gl([6.0, 5.4, -4.8], [5.0, 4.2, -3.9], [0.5, 0.9, -0.5], [0.7, 0.7, -0.5], {fov: 36, flou: 1}), lieu: (t) => <><CouloirMN t={t} targette={1} /><OmbrePieds t={t} /></>,
		jeu: (t, d) => <Ac {...A22(t, d)} />, sujets: () => [[-0.7, 1.6, -0.8]], st: 960},
	// ======================================== 23
	{n: "23a", t: L(23) - 0.2, ecl: "interieur", vue: gl([-9.2, 7.6, -8.6], [-8.4, 7.2, -8.5], [-3.0, 2.4, -7.6], [-3.1, 2.4, -7.7], {fov: 46, flou: 1.4}), lieu: (t) => <ChambreLilaMN t={t} trempe sansCouverture />,
		jeu: (t, d) => {const {H, Li} = A23(t, d); return <><Ac {...H} /><group position={LIT} rotation={[-PI / 2 + 0.2, 0, 0]}><Ac {...Li} /></group><Couverture cle="mn-p1-lit" p={[-4, 2.25, -4.6]} w={4.15} l={4.6} h={0.7} m={COUETTE()} /></>;}, sujets: () => [[-3.8, 3.0, -8.4], [-1.2, 3.8, -7.4]], st: 1420},
	{n: "23b", t: M(23, "Il") - 0.12, ecl: "interieur", vue: (t, d, dur) => insMin(A23(t, d + 3).Li, d / dur, {d: 5.8, pas: 1.0, G: G_LIT, cote: -0.35, haut: -0.05, coupe: 0.55}), coup: M(23, "vite") - 0.05, lieu: (t) => <ChambreLilaMN t={t} trempe sansCouverture />,
		jeu: (t, d) => {const {H, Li} = A23(t, d + 3); return <><Ac {...H} extraMainG={undefined} /><group position={LIT} rotation={[-PI / 2 + 0.2, 0, 0]}><Ac {...Li} /></group><Couverture cle="mn-p1-lit" p={[-4, 2.25, -4.6]} w={4.15} l={4.6} h={0.7} m={COUETTE()} /></>;}, st: 1340},
	// ======================================== 24
	{n: "24a", t: L(24) - 0.15, ecl: "interieur", vue: gl([-2.5, 8.6, -8.3], [-2.8, 8.0, -8.4], [-3.85, 2.5, -8.6], [-3.95, 2.5, -8.6], {fov: 30, flou: 1.4, up: [-1, 0, 0]}), lieu: (t) => <><ChambreLilaMN t={t} sansCouverture /><Taches /></>,
		jeu: (t) => <><group position={[LIT[0] - 0.55, LIT[1], LIT[2]]} rotation={[-PI / 2 + 0.2, 0, 0]}><Ac {...lila(t, sec(1, 18, 38, 23) - (t - L(24)), {a: {brasG: [6, 8, 10], brasD: [4, 6, 6], cou: [2, -20, 0]}, expr: "endormi", vif: 0.2, parties: ["taille"]}, LILA_PLEURS)} /></group><Couverture cle="mn-p1-lit" p={[-4, 2.25, -4.6]} w={4.15} l={4.6} h={0.7} m={COUETTE()} /></>,
		sujets: () => [[-3.5, 2.7, -8.5]], rayon: 2, st: 130},
	{n: "24b", t: M(24, "Elle") - 0.1, ecl: "interieur", vue: (t, d, dur) => {
			const k = d / dur, sq = squelette4(propsVifDoux(argsAc(lilaLit(t, 0)))), m = G_LIT.clone().multiply(sq.tete), c = new THREE.Vector3().setFromMatrixPosition(m);
			const n = new THREE.Vector3(0, 0, 1).transformDirection(m), u = new THREE.Vector3(0, 1, 0).transformDirection(m);
			return {de: ar(c.clone().addScaledVector(n, 5.6 - 0.8 * k).addScaledVector(u, -0.5)), vers: ar(c), fov: 26, flou: 2, up: ar(u)};
		}, lieu: (t) => <ChambreLilaMN t={t} trempe sansCouverture />,
		jeu: (t) => <><group position={LIT} rotation={[-PI / 2 + 0.2, 0, 0]}><Ac {...lila(t, sec(1, 18, 38, 20) - (t - L(24)), {a: {brasG: [6, 8, 10], brasD: [4, 6, 6], cou: [2, 0, 0]}, expr: "endormi", vif: 0.2, parties: ["taille"]}, LILA_PLEURS)} /></group><Couverture cle="mn-p1-lit" p={[-4, 2.25, -4.6]} w={4.15} l={4.6} h={0.7} m={COUETTE()} /></>, sujets: () => [[-4, 3, -8.4]], rayon: 2, st: 1440},
	{n: "24c", t: M(24, "Pour") - 0.12, ecl: "interieur", vue: (t, d, dur) => gros([-0.6, 4.56, -7.0], -80, 4.9, {fov: 24, pas: 0.9, dy: 0.0, flou: 3.5})(t, d, dur), lieu: (t) => <ChambreLilaMN t={t} trempe sansCouverture />,
		jeu: (t, d) => <Ac {...hugo(t, {pos: [-0.6, 0, -7.0], lacet: -82, a: {cou: [10, 0, 0]}, expr: "malheureux", ouverts: true, vif: 0.3, parties: ["taille"]})} />, sujets: () => [[-0.6, 4.6, -7]], rayon: 2, st: 330},
];
const nuit = {amb: "nuit" as const, soleil: {c: "#8a9cff", i: 0.8, dir: [18, 22, 14] as V3}, contre: {c: "#8ab0ff", i: 2.0, az: 150, el: 30}};
const ECL_P1 = {...ECL_MN,
	nuitBleue: {...nuit, hemi: ["#6a7ce0", "#161c48", 0.95] as [string, string, number], cle: {c: "#b4c4ff", i: 1.7, az: -35, el: 24}, etal: {expo: 1.1, sat: 0.12, balance: "#dce4ff"}},
	nuitCuisine: {...nuit, hemi: ["#8a9cf0", "#2a3068", 1.5] as [string, string, number], cle: {c: "#d4deff", i: 3.4, az: -40, el: 30}, etal: {expo: 1.1, sat: 0.12}},
} as typeof ECL_MN;
const A17 = (t: number) => {
	let H = hugo(t, {pos: [-6.4, 0.85, -9.3], lacet: 8, a: {jambeD: [-86, 10, 0, 6], jambeG: [-86, 10, 0, 6], taille: [8, 0, 0], brasD: [40, -10, 60], brasG: [40, -10, 60], cou: [11, 0, 0]}, expr: "triste", vif: 0.5, parties: ["cou"], regard: [0, -0.8]});
	const HM = squelette4(propsVifDoux(argsAc(H))).haut, p = (x: number) => ar(new THREE.Vector3(x, 0.95 + sin(t * 2) * 0.05, 1.75).applyMatrix4(HM));
	H = tendre(H, 1, p(0.55)); H = tendre(H, -1, p(-0.55));
	return H;
};
/** Taches humides sur l'oreiller : auréoles grises aux bords flous (canevas en cache), reflets brillants doux. */
const texTache = (cle: string, centre: string, bord: string, graine: number) => memoM(cle, () => {
	const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!;
	// flaque irrégulière (contour ondulé à trois harmoniques), bord un peu plus marqué, flou
	const forme = () => {g.beginPath(); for (let i = 0; i <= 60; i++) {const a = i / 60 * 2 * PI, R = 88 * (1 + 0.17 * sin(2 * a + graine) + 0.11 * sin(3 * a + graine * 2.3) + 0.06 * sin(7 * a + graine * 5)); g.lineTo(128 + cos(a) * R, 128 + sin(a) * R * 0.92);} g.closePath();};
	g.filter = "blur(9px)"; forme(); g.fillStyle = centre; g.fill();
	g.filter = "blur(4px)"; forme(); g.strokeStyle = centre; g.lineWidth = 7; g.stroke(); g.filter = "none"; void bord;
	const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
	return new THREE.MeshStandardMaterial({map: tex, transparent: true, depthWrite: false, roughness: 0.12, metalness: 0.25, polygonOffset: true, polygonOffsetFactor: -2});
});
const Taches: React.FC = () => {
	const g = memoG("mn-tache-p", () => new THREE.PlaneGeometry(1, 1));
	return <group>{([[-3.3, -8.55, 1.0, 0.82, 1], [-2.95, -9.15, 0.5, 0.44, 4], [-3.1, -7.95, 0.38, 0.34, 2]] as const).map(([x, z, w, l, gr], i) => <group key={i} position={[x, 2.475 + i * 0.002, z]} rotation={[0, gr * 0.7, 0]}>
		<mesh geometry={g} material={texTache(`mn-mouille${gr}`, "rgba(72,86,128,0.7)", "", gr)} rotation={[-PI / 2, 0, 0]} scale={[w, l, 1]} />
		<mesh geometry={g} material={texDoux("mn-eclat", "#ffffffee", 0.15)} position={[-w * 0.12, 0.012, -l * 0.08]} rotation={[-PI / 2, 0, 0.5]} scale={[w * 0.2, l * 0.08, 1]} />
		<mesh geometry={g} material={texDoux("mn-eclat", "#ffffffee", 0.15)} position={[w * 0.14, 0.012, l * 0.14]} rotation={[-PI / 2, 0, 0.3]} scale={[w * 0.08, l * 0.05, 1]} />
	</group>)}</group>;
};
const finDe = (i: number) => (i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIN);

// ================================================================ contrôle chiffré des contacts
export type Contact = {n: string; dur: number; t0: number; acteurs: (t: number, d: number) => Record<string, AcT | {f: AcT; G: THREE.Matrix4}>; mains?: (t: number, d: number) => [string, 1 | -1, V3, number][]; paires: [string, string][]};
const dur = (n: string) => {const i = PLANS.findIndex((p) => p.n === n); return {n, t0: PLANS[i].t, dur: finDe(i) - PLANS[i].t};};
export const CONTACTS: Contact[] = [
	{...dur("1a"), acteurs: (t, d) => {const a = A1a(t, d); return {H: a.H, L: a.Li};}, paires: [["H", "L"]]},
	{...dur("5a"), acteurs: (t, d) => {const a = A5(t, d); return {H: a.A, L: a.B};}, paires: [["H", "L"]]},
	{...dur("6b"), acteurs: (t, d) => ({H: A6(t, d)}), paires: []},
	{...dur("11a"), acteurs: (t, d) => {const a = A11(t, d, 0); return {H: a.H, L: a.Li};}, paires: [["H", "L"]]},
	{...dur("11c"), acteurs: (t, d) => {const a = A11(t, d, 1); return {H: a.H, L: a.Li};}, paires: [["H", "L"]]},
	{...dur("13a"), acteurs: (t, d) => ({H: A13(t, d).H}), paires: []},
	{...dur("15a"), acteurs: (t, d) => {const a = A15(t, d); return {H: a.H, L: a.Li};}, paires: [["H", "L"]]},
	{...dur("16a"), acteurs: (t, d) => {const a = A16(t, d); return {H: a.H, L: a.Li};}, paires: [["H", "L"]]},
	{...dur("19a"), acteurs: (t, d) => {const a = A19a(t, d); return {H: a.H, L: a.Li};}, paires: [["H", "L"]]},
	{...dur("19b"), acteurs: (t, d) => {const a = A19b(t, d); return {H: a.H, L: a.Li};}, paires: [["H", "L"]]},
	{...dur("19d"), acteurs: (t, d) => ({H: A19d(t, d).H}), paires: []},
	{...dur("20a"), acteurs: (t) => ({L: A20(t)}), paires: []},
	{...dur("21a"), acteurs: (t, d) => ({L: A21(t, d)}), paires: []},
	{...dur("23a"), acteurs: (t, d) => {const a = A23(t, d); return {H: a.H, L: {f: a.Li, G: G_LIT}};}, paires: [["H", "L"]]},
];
export const PLANS_MN1 = PLANS.map((p) => ({n: p.n, t: p.t}));

// ---------------------------------------------------------------- scène
const planA = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv + (Number(getInputProps().eps) || 0.0004), T_FIN);
	const i = planA(t), p = PLANS[i], fin = finDe(i), d = t - p.t, du = fin - p.t;
	const v0 = p.vue(t, d, du);
	// caméra à la main (bruit lent, jamais un tirage par image) + coup de zoom sur le mot fort
	const dist = va(v0.de).distanceTo(va(v0.vers)), am = cl(0.0022 * dist, 0.008, 0.06);
	const od: V3 = [bruit(t * 0.9, 1) * am, bruit(t * 1.1, 4) * am * 0.8, bruit(t * 0.8, 7) * am];
	const coup = p.coup === undefined ? 0 : lis(k01(t, p.coup, p.coup + 0.16));
	const vue: Vue = {...v0, de: [v0.de[0] + od[0], v0.de[1] + od[1], v0.de[2] + od[2]], fov: (v0.fov ?? 40) * (1 - 0.13 * coup)};
	const sujets = (p.sujets ? p.sujets(t, d) : [v0.vers]).map(va);
	const ecl = ECL_P1[p.ecl ?? "interieur"];
	return (<>
		<Cam v={vue} />
		<Eclairage4 amb="jour" {...ecl} cible={ar(sujets[0])} sujets={sujets} rayon={p.rayon ?? 3} flou={v0.flou ?? 0} net={va(v0.vers)} />
		{p.lieu(t, d)}
		<React.Fragment key={p.n}>{pret && p.jeu?.(t, d)}</React.Fragment>
	</>);
};

// ---------------------------------------------------------------- sous-titres (mots jaunes, jamais sur un visage ni sous ~1 450 px)
const AFF: string[][] = [["trois", "jours"], ["soixante-huit", "ans"]];
const JAUNE = /^(minuteur|minuteurs|câlin|trois jours|soixante-huit ans|donner|tout|tuer|pleuré|pleurer|cœur)$/i;
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find((ws) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
		if (f) {out.push({mot: f.join(" "), debut: MT[i].debut, fin: MT[i + f.length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f.length - 1].fp}); i += f.length - 1;} else out.push(MT[i]);
	}
	return out;
})();
type Bloc = {m: string; debut: number; fin: number; ligne: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && !JAUNE.test(a.mot) && !JAUNE.test(b.mot) && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne});
	}
	return out;
})();
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_FIN) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	const s = 0.86 + 0.14 * Math.min(1, Math.max(0, (t - b.debut) * 30) / 2);
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[planA(t)].st ?? 1330}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: JAUNE.test(b.m) ? "#ffd93b" : "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const FLASHS = [M(5, "tout"), M(5, "coup")];
const Flash: React.FC<{t: number}> = ({t}) => {const o = Math.max(0, ...FLASHS.map((f) => (t >= f ? 0.8 - (t - f) * 3.2 : 0))); return o > 0 ? <AbsoluteFill style={{background: "#fff0c0", opacity: o}} /> : null;};
const rendu = (t: number) => (<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene t={t} /></ThreeCanvas>);
export const MinuteurP1: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Flash t={t} />
			{!getInputProps().sansSousTitres && <SousTitres f={f} />}
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{AVEC_BRUITAGES && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};
/** Relecture : images 0…3N-1 = 12 / 50 / 92 % de chaque plan ; `liste` = [[plan, 0…1], …] ; `pas` = une image tous les `pas` s. */
export const N_RELECTURE_P1 = PLANS.length * 3;
export const RelectureMinuteurP1: React.FC<{liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = [0.12, 0.5, 0.92][Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = mx(PLANS[i].t, finDe(i), u);
	if (pas) {t = Math.min(t0 + f * pas, T_FIN); i = planA(t); u = (t - PLANS[i].t) / (finDe(i) - PLANS[i].t);}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Flash t={t} />
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
