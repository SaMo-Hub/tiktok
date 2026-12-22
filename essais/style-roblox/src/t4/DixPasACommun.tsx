// « Dix pas » (a55), lot A : aides communes aux plans (figurants, visière du garde, poussière, mélange de lumières).
import React from "react";
import * as THREE from "three";
import {NINO, fouleVille} from "./TroupeDixPas";
import {memoG, memoM} from "./ObjetsDixPasVille";
import {Acteur, Angles4, Pj, V3, cl, mel, res, vise, rebondSq, ajouter, S, C} from "./DixPasBase";

/** les figurants de la ville, fabriqués une fois */
const CACHE = new Map<number, ReturnType<typeof fouleVille>>();
export const fig = (g: number) => {let f = CACHE.get(g); if (!f) {f = fouleVille(g); CACHE.set(g, f);} return f;};

/** main en visière posée à plat sur le front (yeux couverts, bouche dégagée) : réglage validé sur 10A */
export const VISIERE: Angles4 = {brasD: [50, 135, 110, 45, 0], epaules: [0.2, 0.9, 0.2], cou: [-8, 0, 0]};
/** écart d'angle le plus court (°) */
export const ecart = (a: number, b: number) => ((a - b + 540) % 360) - 180;
/** lacet qui tourne de `a` à `b` en ressort depuis `t0` */
export const tourne = (t: number, t0: number, a: number, b: number, f = 2.2, z = 0.45) => a + ecart(b, a) * res(t, t0, f, z);

/** bouffées de poussière au sol qui montent et s'effacent après `t0` */
export const Poussiere: React.FC<{t: number; t0: number; p: V3; large?: number; n?: number; nom: string}> = ({t, t0, p, large = 6, n = 12, nom}) => {
	const u = cl((t - t0) / 0.8);
	const geo = memoG("dpa-pouf", () => new THREE.IcosahedronGeometry(1, 1));
	const m = memoM("dpa-pouf-" + nom, () => new THREE.MeshStandardMaterial({color: "#d8cdb8", transparent: true, depthWrite: false, roughness: 1}));
	m.opacity = 0.55 * (1 - u);
	if (t < t0 || u >= 1) return null;
	return (
		<group position={p}>
			{Array.from({length: n}, (_, i) => {
				const k = i / (n - 1) - 0.5, s = (0.25 + 0.3 * Math.abs(S(i * 7.3))) * (0.5 + 1.4 * u);
				return <mesh key={i} geometry={geo} material={m} scale={s} position={[k * large + C(i * 3.1) * 0.4 * u, 0.25 + u * (0.6 + Math.abs(S(i * 2.7))), S(i * 5.9) * 0.6 * (1 + u)]} />;
			})}
		</group>
	);
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** mélange de deux préréglages de lumière (nombres, couleurs #rrggbb, tableaux, objets) ; `k` par paliers pour ne pas refabriquer un ciel à chaque image */
export const melEcl = (a: any, b: any, k: number): any => {
	if (typeof a === "number" && typeof b === "number") return mel(a, b, k);
	if (typeof a === "string" && typeof b === "string" && a.length === 7 && a[0] === "#" && b[0] === "#") {
		const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(mel(v, y[i], k)).toString(16).padStart(2, "0")).join("");
	}
	if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => melEcl(v, b[i], k));
	if (a && b && typeof a === "object" && typeof b === "object" && !a.isVector3) {
		const o: any = {}; for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) o[c] = c in a && c in b ? melEcl(a[c], b[c], k) : k < 0.5 ? a[c] : b[c];
		return o;
	}
	return k < 0.5 ? a : b;
};
export {NINO, vise};

/** débuts des phrases du narrateur (s) : un geste du corps entier à chacune */
const PHRASES = [0.25, 2.95, 5.71, 9.15, 12.9, 15.7, 20.85, 23.68, 29.13, 32.11, 35.17, 37.28, 40.93, 44.61, 47.68, 50.53, 55.18, 58.19, 61.75, 63.31, 66.76];
/** personnage jamais immobile : balancement, respiration, et à chaque phrase un coup de corps qui dépasse puis se pose ; `k` = ampleur */
export const PjA: React.FC<Acteur & {k?: number}> = ({k = 1, ...c}) => {
	const g = [...c.nom].reduce((n, x) => n + x.charCodeAt(0), 0), ph = (g % 17) * 0.37, retard = (g % 5) * 0.05;
	let coup = 0;
	for (const L of PHRASES) if (c.t >= L + retard && c.t < L + retard + 1.2) coup += rebondSq(c.t, L + retard, 1, 2.2, 4.2);
	const a = ajouter(c.a ?? {}, {taille: [-5 * coup * k, 3 * k * S(c.t * 1.3 + ph), 2.2 * k * S(c.t * 2.1 + ph)], cou: [4 * coup * k, 0, 3 * k * S(c.t * 1.7 + ph * 2)]});
	return <Pj {...c} a={a} lacet={c.lacet + 2.5 * k * S(c.t * 1.9 + ph)} sq={(c.sq ?? 1) * (1 + k * (0.045 * coup + 0.012 * S(c.t * 5.2 + ph)))} />;
};
export const Fig: React.FC<Omit<Acteur, "tn" | "nom"> & {g: number; nom?: string}> = ({g, nom, ...r}) => <PjA {...r} nom={nom ?? "fig" + g} tn={fig(g)} />;
