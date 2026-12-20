// « La corde de lettres » partie 2 (fin) (v12-corde-p2, chaîne ville-absurde, 20/12/2026). Kit t4, 9:16, ~79 s + carton.
// Plan de fabrication : episodes/v12-corde-p2/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json / bouche.json).
// Sans musique : voix + bruitages (episodes/v12-corde-p2/feuille.py → musique.json → outils/musique/compose.py → bruitages.mp3).
// Gabarit : CordeP1.tsx (helpers recopiés : Ac, tendre / Tient, Devant, Lampe…, rien de la partie 1 n'est modifié). Décor LieuCorde + BureauMaire,
// troupe TroupeCorde / TroupeCorde2 / MathildeCorde2, objets ObjetsCorde / ObjetsCorde2, sépia SepiaCorde pour les flash-back de 1966.
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, squelette4, usePret4} from "./Perso4";
import {Vif} from "./PersoVif4";
import {PersoVifDoux, propsVifDoux} from "./VifDoux";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {CORDE, ECL_CORDE, LieuCorde, PropsLieuCorde, Seau, TableCafe, geoCorde, matCorde} from "./LieuCorde";
import {CELESTE, MATHILDE, MathildeAuFauteuil, POSE_ASSISE, POSE_PARAPLUIE, figurantBas, figurantHaut, poseTricot} from "./TroupeCorde";
import {LEO, MAIRE, PAPI} from "./TroupeVille";
import {BOULANGER, MAMAN} from "./TroupeLutins";
import {melanger, pose} from "./Poses4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import {toile, alea} from "./Tex4";
import {matUni} from "./Mat4";
import {CiseauxGeants, Enveloppe, FactureMairie, FilYaourt, LettreAmour, PluieEnveloppes, PotYaourt, SOMMET_POT} from "./ObjetsCorde";
import {Ballons, Baguette, Boulette, CordeNeuve, Crayon, FeuilleEnfin, FeuilleHabitant, FeuilleParchemin, FeuilleVierge, Lettre601, LettrePliee, MetreRuban, PileFeuilles, PileLettres, PremiereLettre, Stylo, CorbeilleFactures} from "./ObjetsCorde2";
import {MAIRE_JEUNE, MATHILDE_JEUNE, PAPI_ECRIT, maireQuiPleure} from "./TroupeCorde2";
import {GouttesMoustache, Langue, LarmesJoues} from "./AccessoiresCorde2";
import {MathildeFauteuil2} from "./MathildeCorde2";
import {Aiguille} from "./AccessoiresCorde";
import {PIECE, P, MeublesBureau, CordeSaison2, PieceBureau, BoutCoupeGros} from "./BureauMaire";
import {AU_SOL, BaseNuages, CELESTE_1A, ECL_CORDE2, FlaquesNuit, SIEGE_BUREAU, TAS_1A, TasPlat, tasNeuf} from "./DecorCorde2";
import {SepiaCorde} from "./SepiaCorde";
import mots from "../../episodes/v12-corde-p2/mots.json";
import bouches from "../../episodes/v12-corde-p2/bouche.json";
import lignesVoix from "../../episodes/v12-corde-p2/lignes.json";

const SLUG = "v12-corde-p2";
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number; qui: string}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
const MT = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
/** `fp` = dernier mot d'une phrase (. ? ! … :) d'après le texte de la ligne : un groupe de sous-titre ne le dépasse jamais. */
(() => {
	(lignesVoix as unknown as {texte: string}[]).forEach((l, i) => {
		const mw = MT.filter((m) => m.ligne === i); let k = -1;
		for (const t of l.texte.split(/\s+/)) {
			if (/[\p{L}\p{N}]/u.test(t)) {k++; if (mw[k] && /[.?!…:]["»”]*$/.test(t)) mw[k].fp = true;}
			else if (k >= 0 && /[.?!…:]/.test(t) && mw[k]) mw[k].fp = true;
		}
	});
})();
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
const NL = LG.length - 1;
const T_FIGE = LG[NL].fin + 0.1;
const T_NOIR = T_FIGE + 0.25;
const FIN = T_NOIR + 0.15;
export const DUREE_CORDE_P2 = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
export {FIN as FIN_CORDE_P2, T_FIGE as T_FIGE_CORDE2};
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin;
const H = CORDE.YH;
// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number; far?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
const gros = (c: V3, az: number, d = 9, o: {fov?: number; flou?: number; dy?: number; pas?: number; vy?: number; tourne?: number; penche?: number} = {}): Vue => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = Math.sin(rad(az2)), c2 = Math.cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 4, penche: o.penche};
};

// ---------------------------------------------------------------- acteurs (couche vivante)
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; qui?: string; gain?: number};
const HumeurCtx = React.createContext<Humeur>("calme");
/** Humeur de la couche vivante (par moments de l'histoire). */
type Cote = "brasD" | "brasG";
type AcT = AcP & {tenus?: Cote[]};
const argsAc = ({qui, gain, vif, humeur, parties, tenus, ...p}: AcT, hc: Humeur): Perso4Props & Vif => {
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	let pa: readonly Partie[] = parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a));
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: Math.max(vif ?? 1.45, levee ? 1.0 : 1.3), humeur: humeur ?? hc, ...p, parle: qui ? Math.min(1, en(qui, p.t) * (gain ?? 1)) : 0} as Perso4Props & Vif;
};
const Ac: React.FC<AcT> = (p) => {const hc = React.useContext(HumeurCtx); return <PersoVifDoux {...argsAc(p, hc)} />;};
/** Position (repère du lieu) de la paume : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVifDoux(argsAc(p, humeurDe(p.t))), cote));
/** Oriente le bras `cote` pour que sa paume arrive sur `T` (Gauss-Newton sur 3 angles, mêmes matrices que le rendu). */
const tendre1 = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	const mk = (q: number[]): AcT => ({...f, tenus: f.tenus?.includes(cle) ? f.tenus : [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], Math.max(a0[2] ?? 0, 10)];
	for (let it = 0; it < 14; it++) {
		const P = palmeDe(mk(q), cote), e = T.clone().sub(P);
		if (e.length() < 0.006) break;
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.5; return palmeDe(mk(q2), cote).sub(P).multiplyScalar(1 / 1.5);});
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.02 : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		q = q.map((v, k) => v + cl(dl[k], -25, 25)); q[2] = cl(q[2], 0, 150);
	}
	return mk(q);
};
const STARTS: number[][] = [[80, 30, 135], [110, 0, 120], [100, -20, 135], [60, 40, 100], [130, 10, 110], [40, 20, 140], [90, 4, 8]];
/** v4 : le jeu de parties de la couche vivante est décidé UNE FOIS sur la pose demandée (avant IK). Avant, `argsAc` le décidait sur le résultat de l'IK
 *  (bras levé > 50°) : un bras résolu autour de 50° faisait basculer tête, jambes et regard d'une image à l'autre (9a, 2a, 11a). */
const partiesStables = (f: AcT): AcT => {
	if (f.parties) return f;
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!f.a && (lev(f.a.brasD) > 50 || lev(f.a.brasG) > 50);
	return {...f, parties: levee ? VIF.souffle : autoParties(f.a)};
};
/** Journal de l'IK pour outils/controle_corde2.ts (jamais actif dans un rendu). */
export const IKLOG: {on: boolean; l: {nom: string; t: number; cote: number; e: number; ang: number[]}[]} = {on: false, l: []};
/** Gauss-Newton amorti (Levenberg-Marquardt) sur 3 angles (épaule avant, écart, coude) : la paume de `f` vient sur `T`. Amortissement en unités de degrés (l'ancien `tendre1`, à 0,02, avançait de < 1° par itération). */
const resoudre = (f: AcT, cote: 1 | -1, T: THREE.Vector3, tol = 0.004, maxIt = 30): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = (f.a?.[cle] as number[]) ?? STARTS[0];
	const mk = (q: number[]): AcT => ({...f, tenus: f.tenus?.includes(cle) ? f.tenus : [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], cl(a0[2] ?? 0, 6, 150)], P = palmeDe(mk(q), cote), e = T.clone().sub(P), lam = 1e-3;
	for (let it = 0; it < maxIt && e.length() > tol; it++) {
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1; return palmeDe(mk(q2), cote).sub(P);});
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? lam : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		const qn = q.map((v, k) => v + cl(dl[k], -20, 20)); qn[0] = cl(qn[0], -150, 172); qn[1] = cl(qn[1], -125, 125); qn[2] = cl(qn[2], 6, 150);   // v5 : coude jamais à 0 (le blocage à 0 faisait des pics de 8° à l'entrée / sortie du blocage) ; pas de bras à la verticale : c'est la singularité où la solution bascule de 180°
		const Pn = palmeDe(mk(qn), cote), en = T.clone().sub(Pn);
		if (en.length() < e.length()) {q = qn; P = Pn; e = en; lam = Math.max(lam / 3, 1e-6);} else lam *= 4;
	}
	return mk(q);
};
/** v4 : la cible d'une paume ne doit pas être dans le corps de celui qui la tend (torse élargi de `m`, tête) : elle est repoussée vers l'avant, le côté ou le haut selon la sortie
 *  la plus courte. Fonction continue de la cible (distance de sortie), jamais un seuil. `m` = marge (0 = désactivé, ex. un pot contre l'oreille). */
const evite = (f: AcT, T: THREE.Vector3, m = 0.55): THREE.Vector3 => {
	if (m <= 0) return T;
	const sq = squelette4(propsVifDoux(argsAc(f, humeurDe(f.t)))), tl = f.taille ?? 1, l = T.clone().applyMatrix4(sq.haut.clone().invert()).multiplyScalar(1 / tl);
	const hx = 1 + m, zf = 0.5 + m;
	if (Math.abs(l.x) < hx && l.y > -m && l.y < 2 + m && l.z > -zf && l.z < zf) {
		const cAv = zf - l.z, cCote = hx - Math.abs(l.x), cHaut = 2 + m - l.y, cArr = (l.z + zf) * 3;
		const mn = Math.min(cAv, cCote * 1.6, cHaut * 2, cArr);
		if (mn === cAv) l.z = zf; else if (mn === cCote * 1.6) l.x = Math.sign(l.x || 1) * hx; else if (mn === cHaut * 2) l.y = 2 + m; else l.z = -zf;
	}
	let w = l.multiplyScalar(tl).applyMatrix4(sq.haut);
	const c = new THREE.Vector3().setFromMatrixPosition(sq.tete), r = 1.0 * tl + 0.3, dv = w.clone().sub(c);
	if (dv.length() < r) w = c.clone().add(dv.length() > 1e-4 ? dv.setLength(r) : new THREE.Vector3(0, 0, r));
	return w;
};
/** IK par CONTINUATION (v4) : la paume part de celle de la pose demandée par le plan et glisse vers la cible en 8 pas, chacun résolu depuis le précédent ;
 *  la solution est donc une fonction continue de la cible (aucune bascule d'une solution à l'autre quand la cible bouge). Repli multi-départs seulement si la cible
 *  n'est pas atteinte à 0,12 près. */
const tendre = (f0: AcT, cote: 1 | -1, T0: THREE.Vector3, marge = 0.85): AcT => {
	const f = partiesStables(f0), T = evite(f, T0, marge), cle: Cote = cote < 0 ? "brasD" : "brasG", d0 = (f.a?.[cle] as number[] | undefined) ?? STARTS[0];
	let q: AcT = {...f, tenus: f.tenus?.includes(cle) ? f.tenus : [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [d0[0], d0[1], d0[2] ?? 0, d0[3] ?? 0, d0[4] ?? 0, d0[5] ?? 0]} as Angles4};
	const P0 = palmeDe(q, cote);
	for (let k = 1; k <= 8; k++) q = resoudre(q, cote, P0.clone().lerp(T, k / 8), k === 8 ? 0.004 : 0.02, 12);
	let e = palmeDe(q, cote).distanceTo(T);
	if (e > 0.02) {q = resoudre(q, cote, T); e = palmeDe(q, cote).distanceTo(T);}
	// e > 0,02 : la cible est hors d'atteinte (la paume va au plus près, bras tendu) ; on ne change jamais de solution (pas de repli multi-départs : c'était la source des bascules).
	if (IKLOG.on) IKLOG.l.push({nom: f.nom, t: f.t, cote, e, ang: [...((q.a?.[cle] as number[]) ?? [])]});
	return q;
};
/** IK multi-départs (ancienne version, v1-v3) : garde la solution dont la paume est la plus proche de `T`. Repli de `tendre`. */
const tendreMulti = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", d0 = (f.a?.[cle] as number[] | undefined) ?? STARTS[0];
	let best: AcT | null = null, be = 1e9;
	for (const st of [d0, ...STARTS]) {
		let q = tendre1({...f, a: {...f.a, [cle]: [st[0], st[1], st[2], 0, 0]} as Angles4}, cote, T);
		for (let i = 0; i < 3 && palmeDe(q, cote).distanceTo(T) > 0.02; i++) q = tendre1(q, cote, T);
		const e = palmeDe(q, cote).distanceTo(T);
		if (e < be) {be = e; best = q;}
		if (be < 0.03) break;
	}
	return best as AcT;
};
const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const merge = <T extends AcT>(b: T, o: Partial<AcT> = {}): T => ({...b, ...o, a: {...(b.a ?? {}), ...(o.a ?? {})}} as T);
/** Vecteur « devant » (lacet en degrés) et « à droite du personnage ». */
const dev = (lacet: number): V3 => [Math.sin(rad(lacet)), 0, Math.cos(rad(lacet))];
const droite = (lacet: number): V3 => [-Math.cos(rad(lacet)), 0, Math.sin(rad(lacet))];
const plus = (p: V3, ...o: [V3, number][]): V3 => o.reduce((s, [v, k]) => [s[0] + v[0] * k, s[1] + v[1] * k, s[2] + v[2] * k] as V3, p);
/** Un acteur dont une main (cote) est amenée sur `T` ; `objet(T)` est dessiné dans la paume. */
const Tient: React.FC<{p: AcT; cote: 1 | -1; T: V3; children?: React.ReactNode | ((mp: (l: V3) => V3, inv: (w: V3) => V3) => React.ReactNode); rot?: V3; loc?: V3; echelle?: number; monde?: V3; marge?: number; rObj?: number; contact?: boolean}> =
	({p, cote, T, children, rot = [0, 0, 0], loc = [0, 0, 0], echelle = 1, monde, marge, rObj = 0.45, contact}) => {
		const TT = v3(T), q = tendre(p, cote, TT, marge), M = repereMain4(propsVifDoux(argsAc(q, humeurDe(q.t))), cote), P = new THREE.Vector3().setFromMatrixPosition(M);
		if (children) logObj("objet", p.nom + ":tenu", [[P.x, P.y, P.z]], rObj, contact ? p.nom : undefined);
		const dbg = !!(getInputProps() as {mainsDebug?: boolean}).mainsDebug;
		const Mi = M.clone().multiply(new THREE.Matrix4().compose(v3(loc), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(echelle, echelle, echelle))), Mv = Mi.clone().invert();
		const mp = (l: V3): V3 => {const w = new THREE.Vector3(...l).applyMatrix4(Mi); return [w.x, w.y, w.z];};
		const inv = (w: V3): V3 => {const l = new THREE.Vector3(...w).applyMatrix4(Mv); return [l.x, l.y, l.z];};
		const kid = typeof children === "function" ? children(mp, inv) : children;
		return <><Ac {...q} />
			{kid && (monde ? <group position={[P.x + monde[0], P.y + monde[1], P.z + monde[2]]} rotation={rot} scale={echelle}>{kid}</group>
				: <group matrixAutoUpdate={false} matrix={M}><group position={loc} rotation={rot} scale={echelle}>{kid}</group></group>)}
			{dbg && <>{[[TT, "#ff0000", 0.25], [P, "#00ff00", 0.14]].map(([c, col, r], i) => <mesh key={i} position={c as THREE.Vector3} renderOrder={50}><sphereGeometry args={[r as number, 10, 8]} /><meshBasicMaterial color={col as string} depthTest={false} toneMapped={false} /></mesh>)}</>}</>;
	};

/** Comme `Tient`, sans IK : le bras garde l'angle donné par le plan (`a.brasD` / `a.brasG`) et l'objet est posé à la paume (course : une cible fixe dans le monde obligerait le bras à compenser chaque rebond). */
const TientPose: React.FC<{p: AcT; cote: 1 | -1; children?: React.ReactNode | ((mp: (l: V3) => V3, inv: (w: V3) => V3) => React.ReactNode); rot?: V3; loc?: V3; echelle?: number; rObj?: number; contact?: boolean}> = ({p, cote, children, rot = [0, 0, 0], loc = [0, 0, 0], echelle = 1, rObj = 0.45, contact}) => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", q = partiesStables({...p, tenus: [...(p.tenus ?? []), cle]}), M = repereMain4(propsVifDoux(argsAc(q, humeurDe(q.t))), cote);
	if (children) {const P = new THREE.Vector3().setFromMatrixPosition(M); logObj("objet", p.nom + ":tenu", [[P.x, P.y, P.z]], rObj, contact ? p.nom : undefined);}
	const Mi = M.clone().multiply(new THREE.Matrix4().compose(v3(loc), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(echelle, echelle, echelle))), Mv = Mi.clone().invert();
	const mp = (l: V3): V3 => {const w = new THREE.Vector3(...l).applyMatrix4(Mi); return [w.x, w.y, w.z];};
	const inv = (w: V3): V3 => {const l = new THREE.Vector3(...w).applyMatrix4(Mv); return [l.x, l.y, l.z];};
	return <><Ac {...q} /><group matrixAutoUpdate={false} matrix={M}><group position={loc} rotation={rot} scale={echelle}>{typeof children === "function" ? children(mp, inv) : children}</group></group></>;
};
/** v5 : mélange de deux poses complètes (courbes continues, jamais de bascule) ; `k` 0 → a, 1 → b. */
const fond = (a: Angles4, b: Angles4, k: number): Angles4 => melanger(a, b, k);
/** v5 : course douce de Céleste (sinus purs, aucune pointe : l'ancienne `pose("courir")` durcissait le sinus en x^0,45 et claquait à chaque passage de zéro). `v` 0…1 = vitesse (0 = debout), `t` = temps. */
const courseDouce = (t: number, v: number): Angles4 => {
	const ph = t * Math.PI * 2 * 1.25, s = Math.sin(ph), jambe = (p: number): [number, number, number, number] => [-18 * v - 48 * v * Math.sin(p), 10 * v + 24 * v * (1 + Math.sin(p + Math.PI / 5)), 0, 2];
	return {jambeD: jambe(ph), jambeG: jambe(ph + Math.PI), brasG: [4 + 30 * v * -s, 8, 20 + 40 * v, 0, 4], racine: [0, 8 * v, 0], taille: [2 * v, 0, 3 * v * s], cou: [-6 * v, 0, 0]} as Angles4;
};
// ---------------------------------------------------------------- types de plan
type Br = Angles4["brasG"];
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
const REST_B = [8, 8, 14, 0, 4];
/** v5 : angles de départ de l'IK, coudes écartés. */
const ECARTE = [40, 30, 62, 0, 0];
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
/** Léo hausse les épaules. */
const hausse = (t: number, t0: number): Angles4 => {
	const e = imp(t, t0, 3.6, 0.35) * (1 - lis(k01(t, t0 + 0.9, t0 + 1.6)));
	return {epaules: [0, 0.3 * e], brasD: mixA(REST_B, [22, 28, 58, 0, 0], e), brasG: mixA(REST_B, [22, 28, 58, 0, 0], e), cou: [0, 0, 11 * e]};
};
/** Tête levée (regarder le plafond gris). */
const HAUT: Angles4 = {cou: [-26, 0, 0]};
// ---------------------------------------------------------------- tenues et acteurs de base
const LEO_P: V3 = CORDE.leo, CEL_P: V3 = CORDE.celeste;
const leo = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Leo", t, ...LEO, pos: LEO_P, lacet: 20, expr: "tendre", regard: [0, 0]} as AcT, o);
const cel = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Celeste", t, ...CELESTE, pos: CEL_P, lacet: 35, expr: "sourire", regard: [0, 0]} as AcT, o);
const maire = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Maire", t, ...MAIRE, pos: [1, H, -13], lacet: 0, expr: "moqueur", regard: [0, 0]} as AcT, o);
const FH: [Tenue4, V3, number][] = [[figurantHaut(1), [5.0, H, -3.6], -20], [figurantHaut(2, {genre: "fille"}), [11.2, H, -5.6], -40], [figurantHaut(5), [8.0, H, -10.0], 10]];
const FB: [Tenue4, V3, number, Angles4?][] = [[figurantBas(1), [-5.5, 0, 6.5], 160], [figurantBas(2, {genre: "fille"}), [6.5, 0, -2.5], 220], [figurantBas(3, {parapluie: true}), [-8.5, 0, -2.0], 120, POSE_PARAPLUIE]];
/** Gens d'en haut : sourient. */
const GensHaut: React.FC<{t: number; sans?: number[]; expr?: string}> = ({t, sans = [], expr = "sourire"}) => <>
	{FH.map(([T, pos, lacet], i) => sans.includes(i) ? null : <Ac key={i} nom={"FH" + i} t={t} {...T} pos={pos} lacet={lacet} expr={expr as never} />)}</>;
/** Gens d'en bas ; `haut` = regardent le plafond. */
const GensBas: React.FC<{t: number; sans?: number[]; haut?: boolean; expr?: string}> = ({t, sans = [], haut = false, expr = "neutre"}) => <>
	{FB.map(([T, pos, lacet, a], i) => sans.includes(i) ? null : <Ac key={i} nom={"FB" + i} t={t} {...T} pos={pos} lacet={lacet} a={{...(a ?? {}), ...(haut ? HAUT : {})}} expr={expr as never} />)}</>;
const MathildeBas: React.FC<{t: number; p?: V3}> = ({t, p}) => <group position={p ?? CORDE.fauteuil} rotation={[0, rad(CORDE.fauteuilLacet), 0]}><MathildeAuFauteuil t={t} /></group>;
/** Avion en papier plié : deux ailes blanches, fuselage (quille) plus gris ; axe vers +z. */
const AvionPapier: React.FC = () => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry(), v: number[] = [], c: number[] = [];
		const tri = (a: number[], b: number[], d: number[], col: number[]) => {v.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) c.push(...col);};
		const N = [0, 0, 1.3], TL = [-1.05, 0.2, -0.9], TR = [1.05, 0.2, -0.9], C = [0, -0.05, -0.9], K = [0, -0.5, -0.75];
		tri(N, TL, C, [1, 1, 1]); tri(N, C, TR, [0.96, 0.96, 0.95]); tri(N, C, K, [0.78, 0.78, 0.76]); tri(N, K, C, [0.78, 0.78, 0.76]);
		g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
	}, []);
	return <mesh geometry={geo} castShadow><meshStandardMaterial vertexColors roughness={0.9} side={THREE.DoubleSide} emissive="#9a9890" emissiveIntensity={0.35} /></mesh>;
};
/** Plafond de brume vu d'en bas (disque gris translucide à y 24,6). */
const Plafond: React.FC = () => <mesh position={[0, 24.6, 0]} rotation={[rad(90), 0, 0]}><circleGeometry args={[18, 32]} /><meshStandardMaterial color="#9aa3b0" roughness={1} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} /></mesh>;
/** Réverbère allumé (poteau, lanterne chaude, lumière). */
const Lampe: React.FC<{p: V3; h?: number}> = ({p, h = 5.4}) => <group position={p}>
	<mesh material={mat("#2c3240", 0.6)} position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.1, 0.16, h, 8]} /></mesh>
	<mesh position={[0, h + 0.3, 0]}><sphereGeometry args={[0.46, 12, 10]} /><meshBasicMaterial color="#ffd890" toneMapped={false} /></mesh>
	<mesh material={mat("#2c3240", 0.6)} position={[0, h + 0.85, 0]}><coneGeometry args={[0.55, 0.35, 8]} /></mesh>
	<mesh position={[0, h + 0.3, 0]}><sphereGeometry args={[1.5, 14, 10]} /><meshBasicMaterial color="#ffc070" transparent opacity={0.22} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
	<pointLight color="#ffc878" intensity={7} distance={11} decay={2} position={[0, h + 0.3, 0]} />
</group>;
/** Deux mains qui tiennent chacune un objet (posé à la paume + décalage dans le monde). */
const Tient2: React.FC<{p: AcT; T1: V3; T2: V3; c1?: React.ReactNode; c2?: React.ReactNode; m1?: V3; m2?: V3; rot?: V3; marge?: number; ecarte?: boolean}> = ({p: p0, T1, T2, c1, c2, m1 = [0, 0.3, 0], m2 = [0, 0.3, 0], rot = [0, 0, 0], marge, ecarte}) => {
	const p = ecarte ? {...p0, a: {brasD: ECARTE as never, brasG: ECARTE as never, ...(p0.a ?? {})}} as AcT : p0;   // v5 : départ de l'IK coudes écartés (la solution la plus courte plaquait les avant-bras au torse)
	const q = tendre(tendre(p, 1, v3(T1), marge), -1, v3(T2), marge), P1 = palmeDe(q, 1), P2 = palmeDe(q, -1);
	if (c1) logObj("objet", p.nom + ":tenu1", [[P1.x + m1[0], P1.y + m1[1], P1.z + m1[2]]], 0.3); if (c2) logObj("objet", p.nom + ":tenu2", [[P2.x + m2[0], P2.y + m2[1], P2.z + m2[2]]], 0.3);   // objet tenu = point + rayon 0,3 (un stylo, une feuille, un bout de corde)
	return <><Ac {...q} />{c1 && <group position={[P1.x + m1[0], P1.y + m1[1], P1.z + m1[2]]} rotation={rot}>{c1}</group>}{c2 && <group position={[P2.x + m2[0], P2.y + m2[1], P2.z + m2[2]]} rotation={rot}>{c2}</group>}</>;
};
/** Étoiles de choc qui tournent autour d'une tête (`p` = centre de la tête). */
const EtoilesChoc: React.FC<{p: V3; t: number; r?: number}> = ({p, t, r = 0.85}) => <>{[0, 1, 2, 3].map((i) => {
	const a = t * 6 + (i * Math.PI) / 2; return <mesh key={i} position={[p[0] + Math.cos(a) * r, p[1] + 0.55 + 0.08 * sin(t * 9 + i), p[2] + Math.sin(a) * r]} rotation={[0, t * 5, t * 3]} scale={0.2}>
		<octahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#ffd93b" toneMapped={false} /></mesh>;})}</>;
/** Flaque au sol (eau grise, reflet chaud de réverbère). */
const Flaque: React.FC<{p: V3; r?: number}> = ({p, r = 1.5}) => <group position={p}>
	<mesh rotation={[rad(-90), 0, 0]} position={[0, 0.04, 0]} scale={[1.25, 1, 1]}><circleGeometry args={[r, 28]} /><meshStandardMaterial color="#8d9aa6" emissive="#2c343c" roughness={0.35} metalness={0.0} /></mesh>
	<mesh rotation={[rad(-90), 0, 0]} position={[-0.15, 0.05, 0.05]} scale={[1.25, 1, 1]}><circleGeometry args={[r * 0.22, 20]} /><meshBasicMaterial color="#e8f0f8" transparent opacity={0.3} toneMapped={false} /></mesh>
	{[0.5, 0.8, 1.1].map((k, i) => <mesh key={i} rotation={[rad(-90), 0, 0]} position={[0.2 * i - 0.2, 0.055, 0.1]} scale={[1.25, 1, 1]}><ringGeometry args={[r * k * 0.5, r * k * 0.5 + 0.035, 36]} /><meshBasicMaterial color="#dfe9f2" transparent opacity={0.5} toneMapped={false} /></mesh>)}
</group>;
/** Bande de papier tressé (bout de corde ramassé) : tube le long de `pts`, papier crème, écriture bleue. */
const texBande = () => toile("corde-bande", 256, 512, (g) => {
	const r = alea(9); g.fillStyle = "#e9dcb4"; g.fillRect(0, 0, 256, 512);
	for (let i = 0; i < 24; i++) {g.strokeStyle = r() < 0.5 ? "rgba(40,60,130,0.7)" : "rgba(120,80,30,0.6)"; g.lineWidth = 3; g.beginPath(); const y = 12 + i * 21; g.moveTo(10, y); for (let x = 10; x < 240; x += 12) g.lineTo(x + 6, y + (r() - 0.5) * 12); g.stroke();}
});
const BoutCorde: React.FC<{pts: V3[]}> = ({pts}) => {
	const geo = useMemo(() => geoCorde(pts.map(v3), 0.17, 0.05, 12), [JSON.stringify(pts)]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texBande(), roughness: 0.95}), []);
	return <mesh geometry={geo} material={m} castShadow />;
};
/** Objet posé devant la caméra de départ d'un plan (insert) : position et orientation figées dans le monde, la caméra s'en approche. */
const Devant: React.FC<{vue: Vue; d: number; dx?: number; dy?: number; roule?: number; children: React.ReactNode}> = ({vue, d, dx = 0, dy = 0, roule = 0, children}) => {
	const q = useMemo(() => {
		const de = v3(vue.de), vers = v3(vue.vers), f = vers.clone().sub(de).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f);
		const pos = de.clone().add(f.clone().multiplyScalar(d)).add(r.multiplyScalar(dx)).add(u.multiplyScalar(dy));
		const o = new THREE.Object3D(); o.position.copy(pos); o.up.set(0, 1, 0); o.lookAt(de); o.rotateZ(roule);
		return {pos, rot: o.rotation.clone()};
	}, [JSON.stringify(vue), d, dx, dy, roule]);
	return <group position={q.pos} rotation={q.rot}>{children}</group>;
};

// ---------------------------------------------------------------- spécifique à la partie 2
const mat = (c: string, r = 0.8) => matUni(c, r);
const Vv = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP: V3 = [0, 1, 0];
const deg = THREE.MathUtils.radToDeg;
const mixV = (a: V3, b: V3, s: number): V3 => [mx(a[0], b[0], s), mx(a[1], b[1], s), mx(a[2], b[2], s)];
/** Humeur de la couche vivante (par moments de l'histoire). */
const humeurDe = (t: number): Humeur => t < T.p5a ? "attentif" : t < T.p9a ? "triste" : t < T.p13a ? "joyeux" : t < T.p16a ? "attentif" : t < T.p18a ? "tendu" : "joyeux";
/** Les flash-back de 1966 sont en sépia (`SepiaCorde`) : 3a à 3e, 4a (retour progressif en couleur), 7a à 7c, 7d (fondu vers la couleur). */
const sepiaK = (t: number): number => {
	if (t < T.p3a) return 0;
	if (t < T.p4a) return 1;
	if (t < T.p4a + 0.9) return 1 - lis(k01(t, T.p4a + 0.05, T.p4a + 0.9));
	if (t < T.p7a) return 0;
	if (t < T.p7d) return 1;
	if (t < T.p7d + 1.2) return 1 - lis(k01(t, T.p7d + 0.15, T.p7d + 1.2));
	return 0;
};
/** Corde bariolée neuve sur l'axe de la ville (du pied de la corde jusqu'à la roue de la poulie). */
const CordeAxe: React.FC<{bas?: number; haut?: number}> = ({bas = CORDE.bas, haut = CORDE.haut}) => {
	const pts = useMemo(() => {
		const out: THREE.Vector3[] = [], n = Math.max(2, Math.ceil((haut - bas) / 1.5));
		for (let i = 0; i <= n; i++) out.push(Vv(0, bas + ((haut - bas) * i) / n, 0));
		if (haut >= CORDE.haut - 0.01) {const c = Vv(...CORDE.poulie), R = CORDE.roue + CORDE.rayon * 0.6, dp = Vv(CORDE.poulie[0], 0, CORDE.poulie[2]).normalize();
			for (let i = 1; i <= 6; i++) {const a = (i / 12) * Math.PI; out.push(c.clone().addScaledVector(dp, -Math.cos(a) * R).add(Vv(0, Math.sin(a) * R, 0)));}}
		return out;
	}, [bas, haut]);
	if (OBJLOG.on) logObj("fil", "axe", [[0, bas, 0], [0, haut, 0]], CORDE.rayon);
	return <CordeNeuve pts={pts} rayon={CORDE.rayon} />;
};
/** v6 : journal des fils, cordes et objets tenus pour outils/controle_corde2.ts (jamais actif dans un rendu) : `fil` = polyligne (distance à toute tête >= 0,3), `objet` = points d'un objet tenu. */
export const OBJLOG: {on: boolean; l: {kind: "fil" | "objet"; nom: string; pts: V3[]; r: number; contact?: string}[]} = {on: false, l: []};
const logObj = (kind: "fil" | "objet", nom: string, pts: V3[], r = 0.05, contact?: string) => {if (OBJLOG.on) OBJLOG.l.push({kind, nom, pts, r, contact});};
/** Une corde bariolée libre le long de points (repère local). */
const CordeLigne: React.FC<{pts: V3[]; nom?: string}> = ({pts, nom = "corde"}) => {logObj("fil", nom, pts, CORDE.rayon); const p = useMemo(() => pts.map((q) => Vv(...q)), [JSON.stringify(pts)]); return <CordeNeuve pts={p} rayon={CORDE.rayon} />;};
/** v6 : grappe de ballons inclinée (`incl` = rotation autour de z en degrés : > 0 penche vers -x, < 0 vers +x), nœud en `p`. Journal : ficelles (du nœud à la surface de l'ellipsoïde) et ballons. */
const Grappe: React.FC<{p: V3; t: number; incl?: number; roulis?: number; ficelle?: number; n?: number; eclat?: number}> = ({p, t, incl = 0, roulis = 0, ficelle = 2.4, n = 100, eclat}) => {
	if (OBJLOG.on) {
		const rb = 0.55, R = [rb * Math.cbrt(n) * 0.72, rb * Math.cbrt(n) * 0.85, rb * Math.cbrt(n) * 0.72], c = ficelle + R[1] + rb * 0.9, e = new THREE.Euler(rad(roulis), 0, rad(incl)), m = new THREE.Matrix4().compose(Vv(...p), new THREE.Quaternion().setFromEuler(e), Vv(1, 1, 1));
		for (let i = 0; i < 14; i++) for (let j = 0; j < 8; j++) {
			const a = (i / 14) * Math.PI * 2, b = (j / 7) * Math.PI, q = Vv(R[0] * Math.sin(b) * Math.cos(a), c + R[1] * Math.cos(b), R[2] * Math.sin(b) * Math.sin(a)).applyMatrix4(m);
			if (j % 2 === 0) logObj("fil", "ficelle", [p, [q.x, q.y, q.z]], 0); logObj("objet", "ballon", [[q.x, q.y, q.z]], rb);
		}
	}
	return <group position={p} rotation={[rad(roulis), 0, rad(incl)]}><Ballons n={n} t={t} ficelle={ficelle} eclat={eclat} /></group>;
};
/** Avant-bras R6 qui arrive d'en bas (axe y) et poing refermé sur l'axe (la corde passe dedans) : manche, poignet, peau. Origine = centre du poing. */
const MainPrise: React.FC<{manche: string; poignet: string; peau: string; long?: number; tricot?: string}> = ({manche, poignet, peau, long = 3, tricot}) => {
	const m = useMemo(() => ({man: mat(manche, 0.9), poi: mat(poignet, 0.8), peau: mat(peau, 0.7), tri: mat(tricot ?? peau, 0.95)}), [manche, poignet, peau, tricot]);
	return (<group>
		<mesh material={m.man} position={[0, -0.95 - long / 2, 0]} castShadow><boxGeometry args={[1.05, long, 1.05]} /></mesh>
		<mesh material={m.poi} position={[0, -0.72, 0]} castShadow><boxGeometry args={[1.12, 0.42, 1.12]} /></mesh>
		<mesh material={tricot ? m.tri : m.peau} position={[0, -0.02, 0]} castShadow><boxGeometry args={[0.98, 0.9, 0.98]} /></mesh>
		{[-0.34, -0.11, 0.11, 0.34].map((x, i) => <mesh key={i} material={tricot ? m.tri : m.peau} position={[x, 0.22, 0.43]}><boxGeometry args={[0.2, 0.46, 0.18]} /></mesh>)}
		<mesh material={m.peau} position={[0.56, 0.0, 0.28]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.3, 0.55, 0.3]} /></mesh>
	</group>);
};
const mixCol = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), cl(k, 0, 1)).getHexString();
/** Deux mains qui tressent trois bandes de papier écrit (insert 7b / 7d) : les mains croisent les brins (elles montent et descendent en opposition, se rapprochent à chaque passage). `age` 0 = mains de 18 ans (manches de la robe grise), 1 = mains de 78 ans (châle gris-mauve, mitaines tricotées). `t` fait défiler la tresse. */
const MainsTresse: React.FC<{t: number; age: number; haut?: number}> = ({t, age, haut = 6.4}) => {
	const manche = mixCol("#8d929b", "#8e7e94", age), poignet = mixCol("#e8e8ee", "#6e5e74", age), peau = mixCol("#f0d2c0", "#dcc2b4", age);
	const c1 = Math.sin(t * 5.2), c2 = Math.sin(t * 5.2 + Math.PI);
	return (<group>
		<TresseBandes t={t} haut={haut} />
		<group position={[-0.78 + 0.22 * (1 + c1) / 2, 0.8 + 0.4 * c1, 0.05]} rotation={[0, 0, rad(-14 + 6 * c1)]}><MainPrise manche={manche} poignet={poignet} peau={peau} tricot={age > 0.5 ? "#9c8aa4" : undefined} /></group>
		<group position={[0.78 - 0.22 * (1 + c2) / 2, 2.5 + 0.4 * c2, 0.05]} rotation={[0, 0, rad(14 - 6 * c2)]}><MainPrise manche={manche} poignet={poignet} peau={peau} tricot={age > 0.5 ? "#9c8aa4" : undefined} /></group>
	</group>);
};
/** Nuage de poussière blanche (le maire s'assoit par terre) : `d` s depuis le début. */
const Poussiere: React.FC<{p: V3; d: number}> = ({p, d}) => {
	if (d < 0 || d > 1.3) return null;
	const u = d / 1.3;
	return (<group position={p}>{Array.from({length: 9}, (_, i) => {const a = (i / 9) * Math.PI * 2 + 0.4, r = 0.6 + 1.9 * Math.sqrt(u) * (0.7 + 0.3 * ((i * 5) % 3) / 2);
		return <mesh key={i} position={[Math.cos(a) * r, 0.25 + 0.9 * u * (0.6 + 0.2 * (i % 3)), Math.sin(a) * r]} scale={0.45 + 0.7 * u}><sphereGeometry args={[0.5, 14, 12]} />
			<meshStandardMaterial color="#f4efe6" emissive="#b9b2a6" emissiveIntensity={0.4} roughness={1} transparent opacity={0.9 * (1 - u) * (1 - u)} depthWrite={false} /></mesh>;})}</group>);
};
/** Place du café : position (lieu) et lacet d'une chaise de la table `i` (angle `a`, tables tournées de 40° × i). */
const chaiseCafe = (i: number, a: number): {pos: V3; lacet: number; table: V3} => {
	const tab = CORDE.tables[i], ry = rad(i * 40), lx = Math.cos(a) * 2.1, lz = Math.sin(a) * 2.1;
	const wx = tab[0] + lx * Math.cos(ry) + lz * Math.sin(ry), wz = tab[2] - lx * Math.sin(ry) + lz * Math.cos(ry);
	return {pos: [wx, H + 1.55 + 0.07, wz], lacet: deg(Math.atan2(tab[0] - wx, tab[2] - wz)), table: tab};
};
const azDe = (de: V3, vers: V3) => deg(Math.atan2(de[0] - vers[0], de[2] - vers[2]));
const MJ_LANGUE: Tenue4 = {...MAIRE_JEUNE, extraTete: <>{MAIRE_JEUNE.extraTete}<Langue cote={1} /></>};
const brasUp = (d: number, a: number, b: number) => lis(k01(d, a, b));
/** Mathilde au fauteuil, à sa place (repère du lieu). */
const MathildeBas2: React.FC<{t: number; pos?: V3} & Omit<React.ComponentProps<typeof MathildeFauteuil2>, "t">> = ({t, pos, ...r}) =>
	<group position={pos ?? CORDE.fauteuil} rotation={[0, rad(CORDE.fauteuilLacet), 0]}><MathildeFauteuil2 t={t} {...r} /></group>;
/** Feuille posée à plat (face vers le haut) : `lac` = rotation autour de y. */
const Plat: React.FC<{p: V3; lac?: number; children: React.ReactNode}> = ({p, lac = 0, children}) => <group position={p} rotation={[rad(-90), 0, rad(lac)]}>{children}</group>;
const LET16 = 90;
const SEAU_BAS = 0.15;
/** v7 : le seau (le même, `Seau` accroché à la corde de l'axe) reste posé au pied de la corde en 17b, 17c et 18a ; le fauteuil de Mathilde est avancé dans ces trois plans pour que le seau soit à côté de lui (à sa gauche, hors de l'accoudoir). */
const FAUT17: V3 = [-2.39, 0, 0.53];
const D17: V3 = [FAUT17[0] - CORDE.fauteuil[0], 0, FAUT17[2] - CORDE.fauteuil[2]];
const SeauPied: React.FC<{t: number; enveloppe?: boolean}> = ({t, enveloppe}) => <group position={[0, SEAU_BAS, 0]}><Seau t={t} balance={0}>{enveloppe && <group position={[0, 0.1, 0]} rotation={[0.2, 0.6, 0.1]} scale={0.5}><Enveloppe c="#f3ead2" /></group>}</Seau></group>;
const ARM_OREILLE = [80, 30, 135, 0, 0];
/** v5 : pot à l'oreille SANS passer devant le visage : coude écarté sur le côté, torsion -90° (le pli du coude s'ouvre vers le haut), avant-bras vertical. Même angles pour les deux bras. */
const ARM_OREILLE_D = [8, 48, 140, -90, 0];
const FB1 = figurantBas(1), FB2 = figurantBas(2, {genre: "fille"}), FB3 = figurantBas(3, {parapluie: true}), FB4 = figurantBas(4);
/** Vieille corde (celle de la partie 1) qui monte du socle jusqu'à `haut` (7c). */
const MontantVieux: React.FC<{haut: number}> = ({haut}) => {
	const g = useMemo(() => geoCorde([Vv(0, CORDE.bas, 0), Vv(0, (CORDE.bas + haut) / 2, 0), Vv(0, haut, 0)], 0.3), [Math.round(haut * 4)]);
	return <mesh geometry={g} material={matCorde()} castShadow />;
};
/** v5 : bande de papier tressé tenue entre deux points (les paumes), bouts dépassant de 0,25, ventre de `sag`. */
const BandeEntre: React.FC<{a: THREE.Vector3; b: THREE.Vector3; sag?: number}> = ({a, b, sag = 0.4}) => {
	const e = b.clone().sub(a).normalize(), A = a.clone().addScaledVector(e, -0.25), Bq = b.clone().addScaledVector(e, 0.25);
	const pts: V3[] = Array.from({length: 7}, (_, i) => {const u = i / 6, p = A.clone().lerp(Bq, u); p.y -= sag * 4 * u * (1 - u); return [p.x, p.y, p.z] as V3;});
	logObj("fil", "F:bande", pts, 0.17);   // repère du fauteuil (préfixe F:)
	return <BoutCorde pts={pts} />;
};
/** Gros tas de corde bariolée enroulée (au pied du fauteuil, nuit). */
const TasNeuf: React.FC<{r: number; h: number}> = ({r, h}) => {const p = useMemo(() => tasNeuf([0, 0, 0], h, r), [r, h]); return <CordeNeuve pts={p} rayon={0.3} />;};
const BOULANGER_LARME = (t: number): Tenue4 => ({...BOULANGER, extraTete: <>{BOULANGER.extraTete}<LarmesJoues t={t} k={0.9} /></>});
/** Habitants d'en bas qui écrivent (11a). */
const ECR_TN = [figurantBas(1), figurantBas(2, {genre: "fille"}), figurantBas(4), figurantBas(6), figurantBas(8, {genre: "fille"}), figurantBas(9)];
const ECR_POS: V3[] = [[2.6, 0, 3.6], [-3.4, 0, 3.4], [4.4, 0, -0.2], [-1.2, 0, -4.2], [1.8, 0, -3.8], [-0.6, 0, 6.0]];
const ECRIVAINS: {tn: Tenue4; pos: V3; lac: number; f: "cahier" | "rose" | "bleu" | "emballage" | "dessin"; y?: number; a?: Angles4}[] = ECR_POS.map((pos, i) => ({
	tn: ECR_TN[i], pos, lac: deg(Math.atan2(5.4 - pos[0], 12.5 - pos[2])) + (i % 2 ? 22 : -18), f: (["cahier", "rose", "bleu", "emballage", "dessin", "cahier"] as const)[i], y: 3.0 - (i === 4 ? 0.2 : 0)}));
/** Quelqu'un qui écrit debout ou assis : feuille tenue devant la poitrine (inclinée vers lui), stylo / crayon à la main droite, feuille tenue par la gauche. */
const Ecrit: React.FC<{p: AcT; feuille: React.ReactNode; outil?: React.ReactNode; y?: number; avance?: number; incl?: number; couleurOutil?: boolean; face?: number; trace?: number; ecD?: number}> = ({p, feuille, outil, y = 3.0, avance = 1.25, incl = -50, face, trace = 0.09, ecD = 0}) => {
	const lac = p.lacet, f = dev(lac), r = droite(lac), pos = Array.isArray(p.pos) ? (p.pos as V3) : ([(p.pos as THREE.Vector3).x, (p.pos as THREE.Vector3).y, (p.pos as THREE.Vector3).z] as V3), g = graineDe(p.nom);
	const C = plus(pos, [UP, y], [f, avance]);
	// v5 : la main qui écrit trace de petits va-et-vient sur la feuille (sinus lents : aucun pic), l'autre main tient le bord
	const T2 = plus(C, [r, 0.8 + ecD + trace * Math.sin(p.t * 7 + g)], [UP, 0.15 + trace * 0.5 * Math.sin(p.t * 3.5 + g)], [f, 0.1]), T1 = plus(C, [r, -1.3], [UP, -0.45], [f, 0.25]);
	return <>
		<group position={C} rotation={[0, rad(face ?? lac + 180), 0]}><group rotation={[rad(incl), 0, 0]}>{feuille}</group></group>
		<Tient2 p={p} T1={T1} T2={T2} c2={<group rotation={[rad(-53), 0, 0]}><group position={[0, -0.45, 0]}>{outil ?? <Stylo s={1.1} />}</group></group>} m2={[0, 0.15, 0]} rot={[0, rad(lac), 0]} ecarte />
	</>;
};
const graineDe = (nom: string) => [...nom].reduce((s, c) => s + c.charCodeAt(0), 0) % 7;
/** v5 : point (repère de la tête de `p`, en rayons de tête) converti en repère du lieu. */
const pointTete = (p: AcT, l: V3): V3 => {const sq = squelette4(propsVifDoux(argsAc(partiesStables(p), humeurDe(p.t)))), w = new THREE.Vector3(...l).multiplyScalar(p.taille ?? 1).applyMatrix4(sq.tete); return [w.x, w.y, w.z];};
/** v2 : décale toute une vue (caméra et cible, début et fin). */
const dec = (v: Vue, d: V3): Vue => {const a = (p?: V3) => (p ? ([p[0] + d[0], p[1] + d[1], p[2] + d[2]] as V3) : undefined); return {...v, de: a(v.de) as V3, vers: a(v.vers) as V3, a: a(v.a), aVers: a(v.aVers)};};
/** Assis : pelvis sur le plan d'appui (pos.y = assise) ; la tête est alors à ~2,7 au-dessus. */
const ASSIS: Angles4 = {...POSE_ASSISE, racine: [AU_SOL, 0, 0]};
/** Écrire à plat sur une table ou un comptoir : feuille posée en `F` (centre), main qui écrit au-dessus, l'autre main au bord de la feuille. */
const EcritPlat: React.FC<{p: AcT; F: V3; lac: number; feuille: React.ReactNode; outil?: React.ReactNode; T1haut?: V3; k1?: number; trace?: number; dx1?: number}> = ({p, F, lac, feuille, outil, T1haut, k1 = 0, trace = 0.07, dx1 = -0.85}) => {
	const r = droite(lac), f = dev(lac), g = graineDe(p.nom), T2 = plus(F, [r, 0.15 + trace * Math.sin(p.t * 7 + g)], [UP, 0.34], [f, -0.05 + trace * 0.7 * Math.sin(p.t * 3.5 + g)]), T1b = plus(F, [r, dx1], [UP, 0.3], [f, -0.05]);
	const T1: V3 = T1haut ? mixV(T1b, T1haut, k1) : T1b;
	return <><Plat p={plus(F, [UP, 0.03])} lac={lac + 180}>{feuille}</Plat>
		<Tient2 p={p} T1={T1} T2={T2} c2={<group rotation={[rad(-53), 0, 0]}><group position={[0, -0.45, 0]}>{outil ?? <Stylo s={1.1} />}</group></group>} m2={[0, 0.15, 0]} rot={[0, rad(lac), 0]} marge={T1haut ? 0.2 : undefined} ecarte /></>;
};
/** Tresse de trois bandes de papier écrit (lignes d'encre) : hélice serrée dans les mains, bouts libres qui s'écartent au-dessus ; défile avec `t`. */
const TresseBandes: React.FC<{t: number; haut?: number}> = ({t, haut = 6.4}) => {
	const tx = useMemo(() => {const q = texBande().clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.needsUpdate = true; return q;}, []);
	tx.offset.y = -t * 0.45;
	const mats = useMemo(() => ["#ffffff", "#f6ead0", "#e6eefc"].map((c) => new THREE.MeshStandardMaterial({map: tx, color: c, roughness: 0.9, side: THREE.DoubleSide})), [tx]);
	const geos = useMemo(() => [0, 1, 2].map((i) => {
		const N = 90, pos: number[] = [], uv: number[] = [], idx: number[] = [], y0 = -3.5;
		for (let k = 0; k <= N; k++) {
			const y = y0 + ((haut - y0) * k) / N, lib = Math.max(0, y - 4.3), r = 0.2 + lib * 0.34, ph = (i * 2 * Math.PI) / 3 + 2.6 * y - t * 1.3 + lib * 0.4, w = 0.55;
			const cx = r * Math.cos(ph), cz = r * Math.sin(ph), yy = y - lib * lib * 0.07, tx_ = -Math.sin(ph) * w / 2, tz = Math.cos(ph) * w / 2;
			pos.push(cx - tx_, yy, cz - tz, cx + tx_, yy, cz + tz); uv.push(0, y * 0.55, 1, y * 0.55);
			if (k < N) {const b = k * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);}
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}), [Math.round(t * 30), haut]);
	return <group>{geos.map((g, i) => <mesh key={i} geometry={g} material={mats[i]} castShadow />)}</group>;
};
/** 11a : les habitants d'en bas écrivent partout (sous les réverbères, en couple dos / feuille, à une fenêtre). */
const ECR11: {tn: Tenue4; pos: V3; lac: number; f: "cahier" | "rose" | "bleu" | "emballage" | "dessin"; y?: number; a?: Angles4}[] = [   // v5 : resserrés autour de la corde (la caméra reste hors des façades)
	{tn: ECR_TN[0], pos: [4.6, 0, 2.2], lac: 63, f: "cahier"}, {tn: ECR_TN[1], pos: [-6.3, 0, 0.2], lac: -70, f: "rose"}, {tn: ECR_TN[2], pos: [-4.6, 0, -4.6], lac: -50, f: "bleu"},
	{tn: ECR_TN[3], pos: [4.6, 0, -4.4], lac: 30, f: "emballage"}, {tn: ECR_TN[4], pos: [1.6, 0, 5.8], lac: -110, f: "dessin"}];
const DOS_A: V3 = [-2.2, 0, 3.6], DOS_LA = 90, DOS_B: V3 = [-4.9, 0, 3.6];   // v4 : DosB écrit sur le dos de DosA depuis l'arrière (avant : à 1,1 sur le côté, les deux corps se traversaient)
const LP = {coupe: 77.3, chute: 1};
const lb = (o: Partial<PropsLieuCorde> = {}): Partial<PropsLieuCorde> => ({vue: "bas", seau: null, ...LP, ...o});
const lh = (o: Partial<PropsLieuCorde> = {}): Partial<PropsLieuCorde> => ({vue: "haut", seau: null, ...LP, ...o});
type Ecl = Partial<Eclairage4Props> & {cible?: V3};
const E = {haut: ECL_CORDE.haut as Ecl, bas: ECL_CORDE.bas as Ecl, carte: {...ECL_CORDE.carte, cible: [0, 40, 0]} as Ecl, dedans: ECL_CORDE.dedans as Ecl,
	nuit: ECL_CORDE2.basNuit as Ecl, soir: ECL_CORDE2.hautSoir as Ecl, bureau: {...ECL_CORDE2.bureau, cible: P(0, 3, -2)} as Ecl};
const SOLEIL_SOIR: V3 = [18, 3.5, 2];
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; ecl: Ecl; lieu?: Partial<PropsLieuCorde> | ((t: number) => Partial<PropsLieuCorde>);
	sujet?: V3 | null; rayon?: number; jeu: (c: Ctx) => React.ReactNode; kf?: (k: number) => number; st?: number; mathilde?: boolean | V3; secousse?: (t: number) => number;
	bureau?: boolean; corde?: number | boolean;
};
const T = {
	p1b: M(0, "Et") - 0.05, p2a: L(1) - 0.05,
	p3a: L(2) - 0.05, p3b: M(2, "Il", 0, 1) - 0.05, p3d: M(2, "fille") - 0.1, p3e: M(2, "Elle") - 0.05, p4a: L(3) - 0.05,
	p5a: L(4) - 0.05, p5b: M(4, "depuis") - 0.05, p6a: L(5) - 0.05,
	p7a: L(6) - 0.05, p7b: M(6, "elle") - 0.03, p7c: M(6, "une") - 0.05, p7d: M(6, "Pendant") - 0.05,
	p8a: L(7) - 0.05, p8b: M(7, "lui") - 0.05, p9a: L(8) - 0.05, p9b: M(8, "sans") - 0.1,
	p10a: L(9) - 0.05, p10b: M(9, "manquait") - 0.1,
	p11a: L(10) - 0.05, p11b: M(10, "Le") - 0.05, p11c: M(10, "Maman") - 0.1, p11d: M(10, "Papi") - 0.03,
	p12a: L(11) - 0.05, p12b: M(11, "Au") - 0.1,
	p13a: L(12) - 0.05, p14a: L(13) - 0.05,
	p15a: L(14) - 0.05, p15b: M(14, "bout") - 0.03,
	p16a: L(15) - 0.05, p16b: M(15, "Il") - 0.05, p16d: M(15, "Et") - 0.1,
	p17a: L(16) - 0.12, p17b: M(16, "redescendu") - 0.05, p17c: M(16, "une") - 0.05, p17d: M(16, "six") - 0.05,
	p18a: L(17) - 0.05, p18b: M(17, "Enfin") - 0.1, p19a: L(18) - 0.05, p19b: M(18, "Avec") - 0.1, p20a: L(19) - 0.05, p20b: M(19, "Il") - 0.05,
};
const CAFE = chaiseCafe(0, 0.5);
const TETE_CAFE: V3 = [CAFE.pos[0], CAFE.pos[1] + 2.9, CAFE.pos[2]];
const FEUILLE_CAFE: V3 = [CAFE.table[0] + ((CAFE.pos[0] - CAFE.table[0]) / 2.09) * 0.85, H + 2.74, CAFE.table[2] + ((CAFE.pos[2] - CAFE.table[2]) / 2.09) * 0.85];
const M3B_P: V3 = [-4.2, H, -3.6], M3B_L = -28;
const MATH_J: V3 = [0.9, 0, 2.0];
const K13: V3 = [2.4, 76.4, 0.3];            // nœud de la grappe de ballons quand elle arrive en haut
const BAL_BAS: V3 = [-0.2, 0, 1.0];          // coin où l'on tresse la nuit
const COIN = [-1.8, 0, -0.4] as V3;
/** 1b (v3) : seulement le bout de corde coupé, qui pend du haut du cadre au-dessus du vide, pointe effilochée de brins de papier clairs ; se balance et tourne lentement. Aucune structure. */
const BoutSeul: React.FC<{t: number}> = ({t}) => {
	const L = 12, r = 0.5, geo = useMemo(() => geoCorde([Vv(0, 0, 0), Vv(0, -L / 2, 0), Vv(0, -L, 0)], r, 0.1, 14), []);
	const brins = useMemo(() => {const a = alea(21); return Array.from({length: 22}, (_, i) => ({a: (i / 22) * Math.PI * 2 + a() * 0.3, l: 0.5 + a() * 0.9, b: 0.25 + a() * 0.7, w: 0.14 + a() * 0.1, c: ["#fffdf6", "#f3ecd8", "#e8f0fa", "#fbe9d0"][i % 4]}));}, []);
	return (<group position={[0, 86, 46]} rotation={[rad(3.5 * Math.sin(t * 1.1)), rad(t * 40), rad(5 * Math.sin(t * 0.8 + 1))]}>
		<mesh geometry={geo} material={matCorde()} castShadow />
		<group position={[0, -L, 0]}>{brins.map((b, i) => <group key={i} rotation={[0, b.a, 0]}><group position={[r * 0.45, 0, 0]} rotation={[0, 0, b.b + 0.12 * Math.sin(t * 3 + i)]}>
			<mesh material={matUni(b.c, 0.9, 0, 0, true)} position={[0, -b.l / 2, 0]}><planeGeometry args={[b.w, b.l]} /></mesh></group></group>)}</group>
	</group>);
};
/** v5 : place d'arrêt de Céleste devant le maire (16a, 16b) et son lacet (face au maire). */
const CP16: V3 = [-2.6, H, -10.0], LAC16 = deg(Math.atan2(-0.4 + 2.6, -12.4 + 10.0)), RUN16 = 200;
/** v6 : seau posé (sans corde ni anse dressée) : fût de fer bosselé, bord, anse rabattue sur le côté. Origine = centre du fond. */
const SeauPose: React.FC = () => {
	const geo = useMemo(() => {const prof = [Vv(0, 0.02, 0), Vv(0.43, 0.0, 0), Vv(0.45, 0.04, 0), Vv(0.56, 0.86, 0), Vv(0.6, 0.9, 0)].map((q) => new THREE.Vector2(q.x, q.y)); return new THREE.LatheGeometry(prof, 28);}, []);
	const fer = useMemo(() => matUni("#c5cad2", 0.38, 0.45, 0, true), []), fil = useMemo(() => matUni("#8a9098", 0.4, 0.6), []);
	return <group><mesh geometry={geo} material={fer} castShadow receiveShadow /><mesh material={fer} position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.6, 0.03, 6, 28]} /></mesh>
		<mesh material={fil} position={[0.6, 0.86, 0]} rotation={[0, Math.PI / 2, rad(75)]}><torusGeometry args={[0.55, 0.022, 6, 24, Math.PI]} /></mesh></group>;
};
/** v6 : enveloppe crème avec rabat qui s'ouvre (`ouvre` 0 = fermé, 1 = grand ouvert) ; le rabat est au dos (-z), charnière en haut ; une feuille blanche en sort à mesure. Face avant +z. Origine = centre. */
const EnveloppeOuvrable: React.FC<{ouvre: number; s?: number}> = ({ouvre, s = 1}) => {
	const a = rad(150 * ouvre), pa = lis(k01(ouvre, 0.35, 1));
	return <group scale={s}>
		<Enveloppe c="#f3ead2" />
		<mesh material={mat("#fbfaf4", 0.95)} position={[0, 0.3 + 0.28 * pa - 0.1, -0.012]} scale={[1, pa, 1]}><boxGeometry args={[0.8, 0.5, 0.012]} /></mesh>
		<group position={[0, 0.3, -0.026]} rotation={[a, 0, 0]}><mesh material={mat("#e6d9b8", 0.9)} position={[0, -0.15, 0]} castShadow><boxGeometry args={[0.9, 0.3, 0.012]} /></mesh></group>
	</group>;
};
const PLANS: Plan[] = [
	// ======================================== ligne 1 : la carte postale, la corde coupée
	{n: "1a", t: 0, ecl: E.carte, vue: {de: [0, 58, 122], vers: [0, 42, 0], a: [0, 53, 106], aVers: [0, 46, 0], fov: 44, flou: 0, far: 1500}, mathilde: [-2.2, 0, -4.0], sujet: null, kf: lineaire,
		lieu: {vue: "carte", seau: null, coupe: 77.3, chute: 1},
		jeu: ({t}) => <><Ac {...leo(t, {lacet: 200, expr: "triste"})} /><Ac {...cel(t, {pos: CELESTE_1A, lacet: 0, expr: "surpris"})} /><GensHaut t={t} sans={[2]} /><GensBas t={t} haut />
			<BoutCoupeGros t={t} L={27} r={0.85} balance={2.5} /><BaseNuages />{TAS_1A.map((p, i) => <TasPlat key={i} p={p} r={i < 7 ? 1.5 : 1.9} />)}<TasPlat p={CORDE.passant} r={2.2} haut={1.6} /></>},
	{n: "1b", t: T.p1b, ecl: E.haut, vue: {de: [-1.6, 71.6, 32], vers: [0, 73.0, 46], a: [-0.9, 71.4, 33.5], aVers: [0, 73.0, 46], fov: 58, flou: 0, far: 1500}, lieu: lh({sansCorde: true}), sujet: [0, 75, 46], rayon: 5, kf: lineaire,
		jeu: ({t}) => <BoutSeul t={t} />},
	// ======================================== ligne 2 : Léo au milieu du papier
	{n: "2a", t: T.p2a, ecl: E.bas, vue: {de: [-3.4, 4.0, 12.6], vers: [0.9, 3.6, 1.8], a: [-2.8, 3.9, 11.2], aVers: [0.9, 3.6, 1.8], fov: 40, flou: 3}, lieu: lb(), sujet: [0.9, 3.8, 1.9], rayon: 3.4,
		jeu: ({t, d}) => {const u = lis(k01(d, 1.3, 2.0)), base = LEO_P;
			return <Tient2 p={leo(t, {pos: LEO_P, lacet: -10, expr: [[0, "triste"], [M(1, "lettres"), "determine"]] as never, a: {cou: [2 - 24 * u, 0, 0]}})} T1={plus(base, [UP, 2.5], [dev(-10), 0.9], [droite(-10), -0.95])} T2={plus(base, [UP, 2.0], [dev(-10), 0.9], [droite(-10), 0.95])}
				c1={<group scale={0.6}><LettreAmour deplie={1} /></group>} c2={<group scale={0.6}><FactureMairie /></group>} m1={[0, 0.7, 0.35]} m2={[0, 0.7, 0.35]} rot={[0, rad(-10), 0]} />;}},
	// ======================================== ligne 3 : 1966, sépia
	{n: "3a", t: T.p3a, ecl: E.haut, vue: gros([TETE_CAFE[0], TETE_CAFE[1] - 1.5, TETE_CAFE[2]], CAFE.lacet + 8, 10.5, {fov: 38, flou: 3, dy: 3.6, pas: 0.9}), lieu: lh({sansCorde: true, coupe: undefined, chute: undefined}), sujet: TETE_CAFE, rayon: 3,
		jeu: ({t}) => <EcritPlat p={merge({nom: "MaireJ", t, ...MJ_LANGUE, pos: CAFE.pos, lacet: CAFE.lacet, expr: "tendre", regard: [0, 0.2], a: {...ASSIS, taille: [4, 0, 0], cou: [-8 + 2 * sin(t * 1.5), 0, 0]}, parties: VIF.haut} as AcT)}
			F={plus(FEUILLE_CAFE, [dev(CAFE.lacet), 0.6])} lac={CAFE.lacet} feuille={<group scale={0.85}><FeuilleParchemin /></group>} />},
	{n: "3b", t: T.p3b, ecl: E.haut, vue: {de: [-2.5, H + 4.6, 8.4], vers: [-4.2, H + 2.8, -3.0], a: [-2.3, H + 4.0, 8.6], aVers: [-3.9, H + 1.2, -0.6], fov: 60, flou: 0}, lieu: lh({sansCorde: true, coupe: undefined, chute: undefined}), sujet: [-4.2, H + 3.2, -3.4], rayon: 3.6,
		jeu: ({t, d}) => {   // v4 : le lancer est une pose (balancier arrière puis détente), plus une IK : la cible qui traversait le plan de l'épaule faisait basculer la solution de 180°
			const f = dev(M3B_L), REST_R = [8, 8, 14, 0, 4], WIND = [-62, -6, 112, 0, 0], THROW = [112, 4, 10, 0, 0], tl = 0.92;
			const bras = (dd: number) => mixA(mixA(REST_R, WIND, lis(k01(dd, 0.05, 0.5))) as unknown as number[], THROW, lis(k01(dd, 0.5, tl))) as unknown as number[];
			const th = lis(k01(d, 0.5, tl)), mk = (dd: number): AcT => merge({nom: "MaireJ", t, ...MAIRE_JEUNE, pos: M3B_P, lacet: M3B_L, expr: "tendre", parties: VIF.haut, a: {taille: [4 - 6 * lis(k01(dd, 0.5, tl)), 0, 0], brasG: [20, 30, 50, 0, 0], cou: [4, 0, 0], brasD: bras(dd)}} as unknown as AcT);
			const lache = d > tl, u = Math.max(0, d - tl), P1 = palmeDe({...partiesStables(mk(tl)), tenus: ["brasD"]}, -1);
			const Lp: V3 = [P1.x + f[0] * 6.5 * u, P1.y + 1.8 * u - 20 * u * u, P1.z + f[2] * 6.5 * u];
			return <><TientPose p={mk(d)} cote={-1} loc={[0, -0.35, 0.1]} echelle={1.2}>{lache ? null : <LettrePliee />}</TientPose>
				{lache && <group position={Lp} rotation={[u * 7, u * 4, u * 3]} scale={1.2}><LettrePliee /></group>}</>;}},
	{n: "3d", t: T.p3d, st: 250, ecl: E.bas, vue: {de: [3.6, 1.8, 15.5], vers: [0.4, 8, 2], a: [3.0, 2.2, 14.4], aVers: [0.3, 10, 2], fov: 62, flou: 0}, lieu: lb({sansCorde: true, coupe: undefined, chute: undefined}), sujet: [0.5, 5, 3], rayon: 6,
		jeu: ({t, d}) => {const u = lis(k01(d, 0.5, 1.05)), tp = T.p3d - 0.5;   // v4 : 3c (Mathilde qui lit) fusionné ici ; la pluie démarre à « Six cents lettres »
			return <>{d > 0.45 && <PluieEnveloppes t={t - tp} n={24} largeur={12} profondeur={9} hauteur={22} vitesse={5.5} graine={11} colis={0} taille={1.5} />}
				{d > 0.8 && <PluieEnveloppes t={t - tp + 3} n={30} largeur={12} profondeur={9} hauteur={22} vitesse={6.5} graine={23} colis={0} taille={1.4} />}
				{d > 1.15 && <PluieEnveloppes t={t - tp + 7} n={40} largeur={13} profondeur={10} hauteur={22} vitesse={7.5} graine={37} colis={0} taille={1.3} />}
				<Ac {...merge({nom: "MathJ", t, ...MATHILDE_JEUNE, pos: [0.6, 0, 3.8], lacet: 15, expr: [[0, "tendre"], [T.p3d + 0.55, "surpris"]] as never, parties: VIF.souffle,
					a: {cou: [-28, 0, 0], brasD: mixA(REST_B, [150 + 6 * sin(t * 4), 10, 20, 0, 0], u), brasG: mixA(REST_B, [148 - 6 * sin(t * 4), -10, 20, 0, 0], u)}} as AcT)} /></>;}},
	{n: "3e", t: T.p3e, ecl: E.soir, vue: {de: [-8.0, H + 4.4, 6.0], vers: [-4.2, H + 4.2, -3.4], a: [-6.8, H + 4.2, 4.2], aVers: [-4.2, H + 4.2, -3.4], fov: 40, flou: 3}, lieu: lh({sansCorde: true, coupe: undefined, chute: undefined, soleil: SOLEIL_SOIR}), sujet: [-4.2, H + 3.5, -3.4], rayon: 3.2,
		jeu: ({t}) => <Ac {...merge({nom: "MaireJ", t, ...MAIRE_JEUNE, pos: [-4.2, H, -3.8], lacet: -28, expr: "triste", regard: [0.3, 0.2], a: {taille: [12, 0, 0], cou: [-2, 0, 0], brasD: [58, 8, 98, 0, 0], brasG: [14, 8, 24, 0, 0]}, humeur: "triste"} as AcT)} />},
	// ======================================== ligne 4 : retour en couleur
	{n: "4a", t: T.p4a, ecl: E.bas, vue: {de: [4.8, 4.8, 13], vers: [0.7, 4.3, 1.7], a: [4.2, 4.7, 11.8], aVers: [0.8, 4.3, 1.7], fov: 40, flou: 3}, lieu: lb(), sujet: [0.9, 4.5, 1.7], rayon: 2.6,
		jeu: ({t, d}) => <Tient p={leo(t, {lacet: 25, expr: [[0, "neutre"], [T.p4a + 0.5, "moqueur"]] as never, regard: [mx(0, 0.6, lis(k01(d, 0.5, 1.0))), 0], a: {cou: [-8, 8 * lis(k01(d, 0.5, 1.0)), 0]}})} cote={-1} T={plus(LEO_P, [UP, 2.6], [dev(25), 1.1], [droite(25), 1.1])} loc={[0, -0.3, 0.3]} echelle={0.55}><LettreAmour deplie={1} /></Tient>},
	// ======================================== ligne 5 : la vieille dame au pied de la corde
	{n: "5a", t: T.p5a, ecl: E.bas, vue: dec({de: [3.6, 4.4, 6.6], vers: [-2.6, 3.0, -1.4], a: [2.6, 4.0, 5.6], aVers: [-2.9, 3.1, -1.6], fov: 48, flou: 0}, [0.7, 0, -0.55]), lieu: lb(), sujet: [-2.4, 2.8, -1.0], rayon: 4.6, mathilde: false,
		jeu: ({t}) => <><MathildeBas2 t={t} humeur="calme" expr="calme" /><Ac {...leo(t, {pos: [3.4, 0, -3.4], lacet: -100, expr: "tendre", a: {cou: [4, 0, 0]}})} /></>},
	{n: "5b", t: T.p5b, ecl: E.bas, vue: {de: [-4.4, 3.9, 9.56], vers: [-3.4, 3.2, -1.9], a: [-4.15, 3.8, 9.0], aVers: [-3.4, 3.2, -1.9], fov: 28, flou: 3}, lieu: lb(), sujet: [-3.4, 3.2, -1.9], rayon: 2.4, mathilde: false,
		jeu: ({t}) => {const tm = M(4, "Madame"), g = lis(k01(t, tm - 0.15, tm + 0.35));   // v5 : sur « Madame » elle LÈVE la tête et les yeux (avant : elle les baissait)
			return <MathildeBas2 t={t} tt={Math.min(t, tm - 0.15)} humeur="attentif" expr="calme" regard={[mx(0, -0.5, g), mx(0.25, -0.5, g)]} plus={{cou: [mx(16, -3, g), mx(0, -26, g), 0]}} />;}},
	// ======================================== ligne 6 : Mathilde parle (plan tenu)
	{n: "6a", t: T.p6a, ecl: E.bas, vue: gros([-3.6, 3.15, -2.0], 55, 9.4, {fov: 31, flou: 3, dy: 0.5, pas: 0.6}), lieu: lb(), sujet: [-3.6, 3.75, -2.2], rayon: 2.4, mathilde: false,
		jeu: ({t, d}) => {   // v6 : vrai gros plan (fov 26 : la tête, le buste et les mains remplissent le cadre) ; tête relevée vers Léo dès la 1re image ; la MÊME bande, tenue des deux mains devant le ventre (>= 0,3 sous le menton, >= 0,4 devant le corps), jamais sur le visage ; elle la montre en la levant d'à peine 0,12 sur « tressées »
			const tt = M(5, "tressées") - T.p6a, lev = lis(k01(d, tt - 0.4, tt + 0.1)) * (1 - lis(k01(d, tt + 0.5, tt + 1.0))), vv = 0.06 * sin(t * 2.3);
			const TD = new THREE.Vector3(-0.9, 3.12 + 0.2 * lev + vv, 1.15), TG = new THREE.Vector3(0.9, 3.12 + 0.2 * lev - vv, 1.15);   // v7 : bande tenue plus haut (sous le menton) et levée de 0,3 sur « tressées » ; les aiguilles sont POSÉES sur ses genoux (elle a lâché le tricot)
			return <MathildeBas2 t={t} humeur="attentif" expr="sourire" parle={en("mathilde", t)} regard={[0.15, 0.2]} plus={{cou: [-2, -8, 0], taille: [2, 0, 0]}} objD={null} objG={null} bande={false} bascule={0}
				enfant={<>{[-1, 1].map((k) => <group key={k} position={[0.5 * k, 2.36, 1.1]} rotation={[0, rad(14 * k), 0]}><Aiguille long={1.9} rx={90} rz={0} /></group>)}</>}
				tend={[{cote: -1, T: TD, k: 1}, {cote: 1, T: TG, k: 1}]}
				liens={({D, G}) => <BandeEntre a={D} b={G} sag={0.28} />} />;}},
	// ======================================== ligne 7 : 1966, elle ne pouvait pas monter ; soixante ans
	{n: "7a", t: T.p7a, ecl: E.bas, vue: {de: [3.6, 3.6, 9.4], vers: [0.4, 3.6, 0.6], a: [3.0, 3.8, 8.4], aVers: [0.4, 4.0, 0.6], fov: 40, flou: 3}, lieu: lb({sansCorde: true, coupe: undefined, chute: undefined}), sujet: [0.6, 3.8, 1.0], rayon: 3,
		jeu: ({t}) => {const P0: V3 = [0.6, 0, 1.4], f = dev(10), r = droite(10), B = plus(P0, [f, 0.95], [UP, 2.5]);
			return <><Tient2 p={merge({nom: "MathJ", t, ...MATHILDE_JEUNE, pos: P0, lacet: 10, expr: "triste", regard: [0, 0.5], a: {cou: [-24 + 2 * sin(t * 1.3), 0, 0]}} as AcT)} T1={plus(B, [r, -0.5], [UP, -0.08])} T2={plus(B, [r, 0.5], [UP, -0.08])} />
				<group position={B} rotation={[0, rad(10), 0]} scale={1.25}><PileFeuilles n={12} /></group></>;}},
	{n: "7b", t: T.p7b, ecl: E.bas, vue: {de: [7.8, 10.9, 8.0], vers: [0.9, 10.8, 1.5], a: [7.0, 10.85, 7.2], aVers: [0.9, 10.8, 1.5], fov: 32, flou: 0}, lieu: lb({sansCorde: true, coupe: undefined, chute: undefined}), sujet: [0.9, 10.8, 1.7], rayon: 3.4, st: 1280,
		jeu: ({t}) => <group position={[0.9, 9.6, 1.5]}><MainsTresse t={t} age={0} /></group>},
	{n: "7c", t: T.p7c, ecl: E.bas, vue: {de: [2.6, 0.8, 10.4], vers: [0.7, 2.7, 0.8], a: [2.3, 0.9, 9.8], aVers: [0.7, 3.3, 0.8], fov: 50, flou: 0}, lieu: lb({sansCorde: true, coupe: undefined, chute: undefined}), sujet: [0.4, 6, 0.4], rayon: 4.5, kf: lineaire,
		jeu: ({t, d}) => {const h = mx(3.0, 24, lis(k01(d, 0, 0.75)));
			return <><MontantVieux haut={h} />{Array.from({length: 7}, (_, i) => <group key={i} position={[0.9 * Math.cos(i * 2.4 + t * 0.8), 2 + ((t * 2.2 + i * 2.7) % 11), 0.9 * Math.sin(i * 2.4 + t * 0.8)]} rotation={[t + i, i, t * 0.7]} scale={0.5}><Enveloppe c="#f1e6cc" /></group>)}
				<Ac {...merge({nom: "MathJ", t, ...MATHILDE_JEUNE, pos: [1.5, 0, 1.6], lacet: 20, expr: "triste", regard: [0, 0.6], a: {cou: [-30, 0, 0]}} as AcT)} /></>;}},
	{n: "7d", t: T.p7d, ecl: E.bas, vue: {de: [7.8, 10.9, 8.0], vers: [0.9, 10.8, 1.5], a: [7.0, 10.85, 7.2], aVers: [0.9, 10.8, 1.5], fov: 32, flou: 0}, lieu: lb({sansCorde: true, coupe: undefined, chute: undefined}), sujet: [0.9, 10.8, 1.7], rayon: 3.4, st: 1280,
		jeu: ({t, d}) => <group position={[0.9, 9.6, 1.5]}><MainsTresse t={t} age={lis(k01(d, 0.15, 1.1))} /></group>},
	// ======================================== ligne 8 : la corde était sa réponse
	{n: "8a", t: T.p8a, ecl: E.haut, vue: {de: [1.3, 53.0, 3.0], vers: [0.2, 58, 0], a: [2.4, 71, 3.6], aVers: [0.0, 74.5, -0.4], fov: 50, flou: 0, far: 1500}, lieu: (t) => ({vue: t < T.p8a + 0.35 ? "dedans" : "haut", seau: null}), sujet: null, kf: lineaire, corde: false,
		jeu: ({d}) => <pointLight color="#ffd890" intensity={30} distance={14} decay={2} position={[1.5, mx(56, 72, d / 1.5), 2.4]} />},
	{n: "8b", t: T.p8b, ecl: E.haut, vue: {de: [-7.0, H + 3.8, -10.6], vers: [0.4, H + 3.6, -3.4], a: [-6.4, H + 3.8, -10.0], aVers: [0.2, H + 3.6, -3.4], fov: 42, flou: 0}, lieu: {vue: "haut", seau: null}, sujet: [0.4, H + 3.8, -3.0], rayon: 4,
		jeu: ({t, d}) => {const u = k01(d, 0.1, 2.2), x = mx(3.4, -1.2, u);   // v5 : il marche VERS la caméra (qui est du côté des toits), tête tournée à 85° du côté opposé à la corde, nez en l'air, yeux fermés : on voit son profil, il ne regarde jamais l'objectif
			return <Ac {...maire(t, {pos: [x, H, -3.4], lacet: -90, expr: "mepris", ouverts: false, a: {...pose("marcher", t, {vitesse: 0.8}), cou: [-24, -85, 0]}, parties: VIF.marche})} />;}},
	// ======================================== ligne 8 : il fallait qu'il le sache
	{n: "9a", t: T.p9a, ecl: E.bas, vue: {de: [2.2, 3.5, 6.6], vers: [0.9, 3.9, 1.7], a: [1.9, 3.7, 5.8], aVers: [0.9, 4.0, 1.7], fov: 46, flou: 3}, lieu: lb(), sujet: [0.9, 4.0, 1.7], rayon: 2.6,
		jeu: ({t}) => <Tient p={leo(t, {lacet: 10, expr: "determine", a: {cou: [-14, 0, 0]}, regard: [0, 0.5]})} cote={-1} T={plus(LEO_P, [UP, 2.7], [dev(10), 1.1], [droite(10), 1.1])} loc={[0, -0.2, 0.25]} echelle={0.75}><LettreAmour deplie={0.5} /></Tient>},
	{n: "9b", t: T.p9b, ecl: E.bas, vue: {de: [-2.6, 4.2, 13.2], vers: [0.9, 5.4, 1.7], a: [-2.2, 4.4, 12.5], aVers: [0.9, 5.6, 1.7], fov: 52, flou: 0}, lieu: lb(), sujet: [0.9, 6, 1.7], rayon: 5, st: 1280,
		jeu: ({t, d}) => {   // v7 : lancer (anticipation 0,25 s, détente 0,25 s, suivi 0,2 s) puis le bras REDESCEND en 0,45 s ; la tête suit l'avion vers le haut ; l'avion monte, retombe sur sa tête (impact à d = 1,25, ~34,1 s) ; les étoiles naissent sur l'image de l'impact ; >= 0,4 s de réaction avant la coupe ; sous-titres sous le visage
			const tl = 0.55, hit = 1.25, ph = (dd: number) => [lis(k01(dd, 0.0, 0.3)), lis(k01(dd, 0.3, 0.55)), lis(k01(dd, 0.45, 0.75)), lis(k01(dd, 0.7, 1.15))] as const;
			const arm = (a: number, b: number, c: number, e: number) => mixA(mixA(mixA(mixA(REST_B, [-30, 12, 100, 0, 0], a) as unknown as number[], [115, 8, 15, 0, 0], b) as unknown as number[], [92, 10, 34, 0, 0], c) as unknown as number[], REST_B, e);
			const nod = imp(t, T.p9b + hit, 3.4, 0.45), up = lis(k01(d, tl - 0.05, tl + 0.3)) * (1 - lis(k01(d, hit - 0.3, hit)));
			const mk = (tt: number, [aa, bb, cc, ee]: readonly number[]): AcT => leo(tt, {lacet: 5, expr: [[0, "determine"], [T.p9b + hit, "choque"]] as never, a: {cou: [mx(mx(-14, -32, up), 12, nod), 0, 0], brasD: arm(aa, bb, cc, ee) as never}, parties: VIF.souffle});
			const q = mk(t, ph(d)), PL = palmeDe({...mk(T.p9b + tl, ph(tl)), tenus: ["brasD"]}, -1), main: V3 = [PL.x, PL.y, PL.z];
			const tete: V3 = [LEO_P[0], 5.15, LEO_P[2]], cible: V3 = [tete[0] + 0.5, 5.3, tete[2]], u = d - tl, kv = k01(u, 0, hit - tl);
			const pos: V3 = [mx(main[0], cible[0], kv), mx(main[1], cible[1], kv) + 6.0 * 4 * kv * (1 - kv), mx(main[2], cible[2], kv)];
			const touche = d >= hit, lache = d >= tl, dh = Math.max(0, d - hit);
			return <>{lache ? <Ac {...q} /> : <TientPose p={q} cote={-1} loc={[0, -0.2, 0.3]} echelle={0.6} rObj={0.5}><AvionPapier /></TientPose>}
				{lache && !touche && <group position={pos} rotation={[mx(-0.6, 0.9, kv), 0.3, u * 2]} scale={0.6}><AvionPapier /></group>}
				{touche && <group position={[cible[0] + 0.7 * dh, cible[1] - 6 * dh * dh, cible[2]]} rotation={[0.9 + 2 * dh, 0.3, 0.2 + 3 * dh]} scale={0.6}><AvionPapier /></group>}
				{touche && dh < 0.8 && <EtoilesChoc p={[LEO_P[0], 4.6, LEO_P[2]]} t={t} />}</>;}},
	// ======================================== ligne 9 : on a refait la corde
	{n: "10a", t: T.p10a, ecl: E.bas, vue: {de: [-5.2, 4.2, 8.2], vers: [-1.0, 3.0, -1.6], a: [-4.6, 4.1, 7.4], aVers: [-1.0, 3.0, -1.6], fov: 66, flou: 0}, lieu: lb(), sujet: [-0.8, 3.0, -1.6], rayon: 5.5, mathilde: false,
		jeu: ({t, d}) => {const dl = M(9, "lettres") - T.p10a, ex = lis(k01(d, dl - 0.1, dl + 0.5)), banc: V3 = [1.8, 1.28, -1.4], lL = -62, tr = poseTricot(t);   // v5 : caméra du côté où Léo et Mathilde se font face (3/4 sur les deux visages)
			const main1 = plus(banc, [dev(lL), 1.1], [UP, 1.4], [droite(lL), 1.4]), tas: V3 = plus(banc, [dev(lL), 1.1], [UP, 1.1], [droite(lL), -1.7]), mM: V3 = [-2.45, 1.9, -0.2];
			return <><MathildeBas2 t={t} humeur="calme" expr="tendre" objD={null} objG={null} bande={false} plus={{brasD: tr.brasD, brasG: tr.brasG}} />
				<CordeLigne pts={[mM, [-1.5, 1.3, 0.1], [-0.3, 1.0, 0.2], [0.6, 1.5, -0.7], main1]} />
				<group position={[-0.9, 0, 1.1]}><TasNeuf r={1.1} h={0.7} /></group>
				<Tient2 p={leo(t, {pos: banc, lacet: lL, expr: "determine", a: {...ASSIS, taille: [6, 0, 0], cou: [10, 0, 0]}, parties: VIF.haut})} T1={mixV(plus(banc, [dev(lL), 1.1], [UP, 1.3], [droite(lL), -1.4]), tas, ex)} T2={main1} m1={[0, 0.3, 0]} marge={0.3} ecarte
					c1={<BoutCorde pts={[[0, 0.2, 0], [0.1, -0.8, 0.2], [0, -1.7, 0.2]]} />} /></>;}},
	{n: "10b", t: T.p10b, ecl: E.bas, vue: {de: [6.8, 3.9, 9.6], vers: [1.2, 4.3, 1.7], a: [5.8, 6.4, 10.0], aVers: [0.8, 8.6, 0.6], fov: 60, flou: 0}, lieu: lb(), sujet: [0.9, 5, 1], rayon: 5, st: 200, kf: (k) => lis(k01(k, 0.05, 1)),
		jeu: ({t, d}) => {const lg = mx(0.3, 6.5, lis(k01(d, 0.2, 0.75))), mou = mx(0.25, 0.55, lis(k01(d, 0.7, 1.3)))   /* v7 : ruban raide qui monte, bout à peine plié, caméra qui monte pendant tout le plan, sous-titre en haut */, ex = lis(k01(d, 0.1, 0.45)), lac = 8;
			const bas = plus(LEO_P, [UP, 1.9], [dev(lac), 0.2], [droite(lac), 1.55]), poitrine = plus(LEO_P, [UP, 2.2], [dev(lac), 0.2], [droite(lac), 1.6]);   // v8 : main tenue à l'écart du corps, côté extérieur, dès la première image
			return <><CordeLigne pts={[[0, 1.25, 0], [0, 3.0, 0], [0.0, 5.0, 0.0]]} />
				<Tient p={leo(t, {lacet: lac, expr: "determine", a: {cou: [-10, 0, 0]}, regard: [0, 0.3]})} cote={-1} T={mixV(bas, poitrine, ex)} monde={[0, 0, 0]} rot={[0, rad(azDe([6.8, 0, 9.6], [0.9, 0, 1.7]) - 40), 0]}>
					<MetreRuban long={lg} dir={95} mou={mou * 0.8} /></Tient></>;}},
	// ======================================== ligne 10 : toute la ville écrit
	{n: "11a", t: T.p11a, ecl: E.bas, vue: {de: [0, 16.5, 15.0], vers: [0, 1.4, -0.6], a: [0, 13.5, 12.0], aVers: [0, 1.2, -0.7], fov: 56, flou: 0}, lieu: lb({brume: {db: 0.005, dim: 0.95}, sansFlaques: true}), sujet: [0, 3, 0], rayon: 12, mathilde: false, kf: lineaire,
		jeu: ({t, d}) => {const fb = [...ECR11.map((e) => e.pos), DOS_A];   // v5 : plus de fenêtre flottante (le figurant « Fen » et son appui, au milieu de la place, faisaient une grosse ombre noire)
			return <><MathildeBas2 t={t} humeur="calme" expr="calme" />
			{ECR11.map((e, i) => <Ecrit key={i} p={merge({nom: "E" + i, t, ...e.tn, pos: e.pos, lacet: e.lac, expr: "determine", a: {taille: [8 + 4 * sin(t * 2 + i), 0, 0], cou: [14, 0, 0], ...(e.a ?? {})}} as AcT)} feuille={<group scale={0.5}><FeuilleHabitant type={e.f} graine={i + 1} /></group>} y={3.0} />)}
			<Ac {...merge({nom: "DosA", t, ...figurantBas(5), pos: DOS_A, lacet: DOS_LA, expr: "neutre", a: {taille: [52, 0, 0], cou: [-20, 0, 0], brasD: [30, 0, 20, 0, 0], brasG: [30, 0, 20, 0, 0]}} as AcT)} />
			<Ecrit p={merge({nom: "DosB", t, ...figurantBas(7, {genre: "fille"}), pos: DOS_B, lacet: DOS_LA, expr: "determine", a: {taille: [18, 0, 0], cou: [14, 0, 0]}} as AcT)} feuille={<group scale={0.5}><FeuilleHabitant type="rose" graine={9} /></group>} y={3.0} avance={1.4} incl={-30} />
			{Array.from({length: 9}, (_, i) => {const u = ((d * 0.5 + i * 0.12) % 1), a = fb[i % fb.length], b: V3 = [CORDE.fauteuil[0] + 0.8, 2.6, CORDE.fauteuil[2] + 1.8];
				return <group key={i} position={[mx(a[0], b[0], u), mx(a[1] + 3.2, b[1], u) + 2.2 * Math.sin(u * Math.PI), mx(a[2], b[2], u)]} rotation={[u * 5 + i, u * 3, 0]} scale={0.34}><FeuilleHabitant type={["cahier", "rose", "bleu", "emballage", "dessin"][i % 5] as never} /></group>;})}</>;}},
	{n: "11b", t: T.p11b, ecl: E.bas, vue: dec(gros([-10.1, 3.9, -7.8], -6, 12.5, {fov: 38, flou: 3, dy: 0.3, pas: 0.8}), [0.4, 0, -0.2]), lieu: lb(), sujet: [-10.1, 3.6, -7.8], rayon: 3.4,
		jeu: ({t, d}) => {const P0: V3 = [-10.1, 0, -7.8], lac = 45, cp = plus(P0, [dev(lac), 1.5]), RC: V3 = [0.96, 0, -0.29];   // v5 : caméra de l'autre côté du réverbère (poteau hors cadre) ; il écrit, puis la main gauche vient essuyer le coin de l'œil en 0,5 s (tête inclinée ≤ 10°)
			const w = lis(lis(k01(d, 0.3, 1.65))), q = merge({nom: "Boulanger", t, ...BOULANGER_LARME(t), pos: P0, lacet: lac, expr: "tendre", a: {taille: [19, 0, 0], cou: [-8, 0, 0]}, parties: VIF.souffle} as AcT);
			const oeil = pointTete(q, [0.65, 0.22, 0.8]), cote = new THREE.Vector3(...oeil), ct = new THREE.Vector3(...pointTete(q, [0, 0, 0])), haut: V3 = (() => {const v = cote.clone().sub(ct).setLength(1.3); return [ct.x + v.x, ct.y + v.y, ct.z + v.z];})();
			return <><group position={cp} rotation={[0, rad(lac), 0]}><mesh material={mat("#6a4a34", 0.8)} position={[0, 1.2, 0]} castShadow><boxGeometry args={[4.6, 2.4, 1.3]} /></mesh></group>
				<EcritPlat p={q} F={plus(cp, [UP, 2.43])} lac={lac} feuille={<group scale={0.6}><FeuilleHabitant type="emballage" /></group>} T1haut={haut} k1={w} dx1={-0.45} />
				<group position={plus(cp, [RC, 0.95], [UP, 2.4])}><group position={[0, 1.8, 0]} rotation={[0, rad(17), rad(90)]}><Baguette dore={0.8} /></group></group></>;}},
	{n: "11c", t: T.p11c, ecl: E.bas, vue: gros([2.0, 3.9, -1.4], -55, 10.6, {fov: 38, flou: 3, dy: 0.3, pas: 0.8}), lieu: lb(), sujet: [2.0, 3.8, -1.4], rayon: 3,
		jeu: ({t}) => <Ecrit p={merge({nom: "Maman", t, ...MAMAN, pos: [2.0, 1.3, -1.4], lacet: -95, expr: "gene", a: {...ASSIS, taille: [20, 0, 0], cou: [8, 0, 0]}, parties: VIF.souffle} as AcT)}   // v5 : elle écrit (main qui trace), plus d'avant-bras qui remonte devant la bouche
			feuille={<group scale={0.9}><FeuilleHabitant type="maman" /></group>} y={0.5} avance={1.0} incl={-35} face={-55} trace={0.13} />},
	{n: "11d", t: T.p11d, st: 250, ecl: E.bas, vue: gros([2.0, 3.9, -1.4], -95, 10.0, {fov: 38, flou: 3, dy: 0.3, pas: 0.8}), lieu: lb(), sujet: [2.0, 3.8, -1.4], rayon: 3.2,
		jeu: ({t, d, dur}) => {const casse = d > dur - 0.5;
			return <Ecrit p={merge({nom: "Papi", t, ...PAPI_ECRIT, pos: [2.0, 1.3, -1.4], lacet: -95, expr: "determine", a: {...ASSIS, taille: [10, 0, 0], cou: [18 + 3 * sin(t * 9), 0, 0]}, parties: VIF.haut} as AcT)}
				feuille={<group scale={0.85}><FeuilleHabitant type="papi" /></group>} outil={<group scale={1.1}><Crayon casse={casse ? 1 : 0} /></group>} y={1.6} avance={1.35} incl={-62} face={-95} ecD={0.75} />;}},
	// ======================================== ligne 11 : la nuit, le matin, les ballons
	{n: "12a", t: T.p12a, ecl: E.nuit, vue: {de: [-4.6, 7.6, 9.6], vers: [-0.5, 2.4, 0.0], a: [-1.6, 7.4, 11.0], aVers: [-0.5, 2.4, 0.2], fov: 54, flou: 0}, lieu: lb({brume: {db: 0.02, dim: 0.38, gris: 0.05}}), sujet: [-0.6, 2.4, 0.0], rayon: 6, mathilde: false,
		jeu: ({t}) => {   // v5 : plongée sur le groupe (caméra qui tourne), lumière chaude plus douce + remplissage neutre, chacun tient deux brins (mains écartées, bras symétriques), plus de parapluie ; Léo du côté qui regarde la caméra
			const tr = poseTricot(t), brin = (s: number) => <group scale={0.9}><BoutCorde pts={[[0, 0, 0], [0.1 * s, -0.55, 0.1], [0.02 * s, -1.15, 0.05]]} /></group>;
			const bras = (ph: number) => ({brasD: [30 + 3 * sin(t * 2.6 + ph), 10, 46, 8, 0], brasG: [30 + 3 * sin(t * 2.6 + ph + 2), 10, 46, 8, 0]} as Angles4);
			return <><MathildeBas2 t={t} humeur="calme" expr="tendre" objD={brin(1)} objG={brin(-1)} bande={false} plus={{brasD: tr.brasD, brasG: tr.brasG, cou: [24, 0, 0]}} />
				<group position={COIN}><TasNeuf r={1.7} h={1.8} /></group><FlaquesNuit t={t} /><pointLight color="#ffe0bc" intensity={70} distance={18} decay={2} position={[0.4, 5.5, 4.5]} /><pointLight color="#e6eeff" intensity={140} distance={22} decay={2} position={[-3.5, 9, 8]} />
				{[[0.9, 0, 1.4, -45, "leo"], [3.4, 0, -2.0, 40, "fb2"], [-4.9, 0, 1.0, -75, "fb1"], [1.4, 0, -2.8, -160, "fb4"]].map(([x, y, z, lac, w], i) => {
					const T0 = w === "leo" ? LEO : w === "fb2" ? FB2 : w === "fb1" ? FB1 : FB4;
					return <Ac key={i} {...merge({nom: "N" + i, t, ...T0, pos: [x, y, z] as V3, lacet: lac, expr: "determine", a: {...bras(i), taille: [12, 0, 0], cou: [w === "leo" ? -6 : 16, 0, 0]}, objetD: brin(1), objetG: brin(-1), humeur: "las", parties: VIF.souffle} as AcT)} />;})}</>;}},
	{n: "12b", t: T.p12b, ecl: E.bas, vue: {de: [10.5, 4.6, 2.2], vers: [-0.2, 3.9, 3.2], a: [10.2, 4.6, 2.2], aVers: [-0.4, 12.2, 3.2], fov: 58, flou: 0}, lieu: lb(), sujet: [-0.5, 3.6, 1.8], rayon: 5, mathilde: true, st: 1280, kf: (k) => lis(k01(k, 0.5, 1)),
		jeu: ({t}) => {   // v6 : Léo de 3/4 face NOUE le bout de la corde à deux mains, à hauteur de ventre, visage dégagé ; la grappe de 100 ballons flotte SUR LE CÔTÉ (penchée vers -x, loin de sa tête) : ses ficelles convergent au nœud, jamais devant son visage ; au « cent » les mains lâchent et le nœud monte en s'écartant d'abord de lui
			const tr = M(11, "cent") - 0.35, kk = k01(t, tr, tr + 1.1), sy = Math.pow(kk, 1.3), LAC = 50, base: V3 = [-0.6, 0, 1.8], K0: V3 = plus(base, [dev(LAC), 1.0], [UP, 2.5]);
			const K: V3 = [mx(K0[0], K0[0] - 1.0, lis(k01(kk, 0, 0.5))), mx(K0[1], K0[1] + 14, sy), K0[2] + 3.4 * lis(k01(kk, 0, 0.3))];   // v7 : montée lente (1,1 s, 14 de haut) : la grappe reste dans le cadre plus de 0,6 s, la caméra la suit en douceur et Léo lève la tête pour la suivre
			const la = lis(k01(t, tr + 0.2, tr + 0.75)), lache = lis(k01(t, tr + 0.05, tr + 0.95)), noue = 1 - lis(k01(t, tr - 0.1, tr + 0.4)), ph = t * 8;
			const p0 = leo(T.p12b, {pos: base, lacet: LAC, expr: "determine", a: {taille: [8, 0, 0], cou: [10, 0, 0], brasD: [45, 38, 70, 0, 0], brasG: [45, 38, 70, 0, 0]}, regard: [0, -0.2], parties: VIF.souffle});   // IK résolue UNE fois (temps figé : la respiration changeait la solution d'une image à l'autre)
			const qs = tendre(tendre(p0, 1, v3(plus(K0, [droite(LAC), -1.2])), 0.3), -1, v3(plus(K0, [droite(LAC), 1.2])), 0.3);
			const w = (c: number, f: number) => noue * (f * Math.sin(ph + c));
			const bD = qs.a!.brasD as number[], bG = qs.a!.brasG as number[];
			const aa: Angles4 = {...qs.a, brasD: mixA(mixA(bD, [bD[0] + w(0, 7), bD[1] + w(1.2, 6), bD[2] + w(2.1, 8), bD[3] ?? 0, bD[4] ?? 0], noue) as unknown as number[], REST_B, lache) as never, brasG: mixA(mixA(bG, [bG[0] + w(2.4, 7), bG[1] + w(3.6, 6), bG[2] + w(4.5, 8), bG[3] ?? 0, bG[4] ?? 0], noue) as unknown as number[], REST_B, lache) as never};
			const PR = palmeDe(qs, -1), PL = palmeDe(qs, 1), pr: V3 = [PR.x, PR.y, PR.z], pl: V3 = [PL.x, PL.y, PL.z], A: V3 = [COIN[0] + 0.5, 0.5, COIN[2] + 0.2];
			const tail: V3 = mixV(pl, [K[0] + 0.3, K[1] - 0.8, K[2]], lis(k01(kk, 0, 0.5)));
			const bl = (q: V3): V3 => [q[0] - 1.6 * lis(kk), q[1], q[2]];
			return <><CordeLigne pts={[A, bl(mixV([COIN[0] - 0.4, 0.7, COIN[2] + 1.2], mixV(A, K, 0.4), lis(kk))), bl(mixV(pr, mixV(A, K, 0.7), lis(kk))), K, tail]} />
				<group position={COIN}><TasNeuf r={1.3} h={1.2} /></group>
				<Grappe p={K} t={t} incl={0} roulis={mx(62, 0, lis(k01(kk, 0.1, 0.8)))} eclat={0.58} />
				<Ac {...qs} t={t} a={{...aa, cou: [mx(10, -22, la), mx(0, -8, la), 0]}} regard={[0, mx(-0.2, -0.55, la)]} /></>;}},
	// ======================================== ligne 12 : en haut, quelqu'un l'a attrapée
	{n: "13a", t: T.p13a, ecl: E.haut, vue: {de: [8.0, 70.5, 11.0], vers: [1.2, 72, 0], a: [1.8, 72.2, 8.6], aVers: [0.2, 72.0, 0.1], fov: 46, flou: 0, far: 1500}, lieu: lh(), sujet: [0.6, 72, 0], rayon: 5, kf: (k) => lis(k01(k, 0.2, 1)),
		jeu: ({t, d}) => {   // v4 : 13a (les ballons arrivent en haut) et 13b (une main attrape la corde) fusionnés
			const K = mixV([2.0, 60, 0.3], [1.6, 82, 0.2], lis(k01(d, 0, 0.95))), dh = M(12, "attrapée") - T.p13a - 0.2, mh = lis(k01(d, dh - 0.4, dh));
			return <><CordeLigne pts={[[0.2, 40, 0], [0.2, 62, 0], [0.2, 70, 0.1], [mx(0.2, 0.5, lis(k01(d, 0, 0.9))), 75, 0.1], K]} /><group position={K}><Ballons n={100} t={t} /></group>
				{mh > 0 && <group position={[0.2, 71.6 - 6 * (1 - mh), 0.1]} rotation={[0, 0, rad(-50)]}><MainPrise manche="#f7d84a" poignet="#f7d84a" peau="#b97a52" long={2.6} /></group>}</>;}},
	// ======================================== ligne 13 : Céleste
	{n: "14a", t: T.p14a, ecl: E.haut, vue: {de: [-3.4, 74.2, 9.8], vers: [0.9, 73.3, -0.6], a: [-2.2, 73.9, 6.6], aVers: [0.7, 73.0, -0.6], fov: 44, flou: 3, far: 1500}, lieu: lh(), sujet: [0.5, 73.4, -0.8], rayon: 3.2, st: 1280,
		jeu: ({t}) => {   // v7 : le plan finit AVANT le détachement (coupe sur l'insert 15b au mot « bout ») : la corde passe dans ses deux mains sous le menton et part vers le noeud de la grappe ; la lettre ficelée reste pendue au noeud, jamais dans ses mains
			const C: V3 = [0.2, 70, -1.55];
			const RHr: V3 = [-0.7, 73.0, -0.3], LHr: V3 = [1.3, 73.2, -0.3], K: V3 = [2.3, 73.8, -0.35], LP0: V3 = [2.3, 72.8, -0.35];
			const q = cel(t, {pos: C, lacet: 0, qui: "celeste", gain: 2.2, expr: [[0, "surpris"], [T.p14a + 1.9, "tendre"]] as never, a: {taille: [6 + 1.0 * sin(t * 2), 0, 0], cou: [-4, 0, 0], brasD: [75, 40, 60, 0, 0], brasG: [75, 40, 60, 0, 0]}, regard: [0, -0.3], parties: VIF.souffle});
			const sw = (a: number) => 0.1 * sin(t * 1.7 + a);
			return <><CordeLigne pts={[[0.2 + sw(0), 30, 0], [0.2 + sw(1), 60, 0.1], [0.1 + sw(2) * 0.4, 68.8, -0.2], RHr, LHr, K]} nom="corde14" />
				<Grappe p={K} t={t} incl={-60} roulis={-8} />
				<mesh position={[(K[0] + LP0[0]) / 2, (K[1] + LP0[1] + 0.9) / 2, (K[2] + LP0[2]) / 2]} material={mat("#b89a64", 0.9)}><cylinderGeometry args={[0.03, 0.03, Math.max(0.1, K[1] - LP0[1] - 0.9), 5]} /></mesh>
				<Tient2 p={q} T1={LHr} T2={RHr} marge={0.2} ecarte />
				<group position={LP0}><group scale={0.8}><PremiereLettre deplie={0} ficelle /></group></group></>;}},
	{n: "15b", t: T.p15b, ecl: E.haut, vue: {de: [0.1, 110.6, 9.6], vers: [0.1, 110.3, 0], a: [0.1, 108.6, 8.6], aVers: [0.1, 108.3, 0], fov: 36, flou: 0, far: 1500}, lieu: lh(), sujet: [0, 110, 0], rayon: 5, st: 1280, kf: (k) => lis(k01(k, 0, 0.78)),
		jeu: ({t}) => <group position={[0, 110.8, 0]} rotation={[0, 0, rad(1.2 * sin(t * 1.5))]}><PremiereLettre deplie={1} s={1.35} /></group>},
	// ======================================== ligne 15 : le maire pleure
	{n: "16a", t: T.p16a, ecl: E.haut, vue: {de: [-9.6, H + 3.7, -3.4], vers: [0.0, H + 3.3, -3.6], a: [-9.2, H + 3.7, -3.6], aVers: [0.0, H + 3.3, -4.4], fov: 56, flou: 0}, lieu: lh(), sujet: [-0.6, H + 3.2, -4.6], rayon: 6, kf: lineaire,
		jeu: ({t, d}) => {   // v6 : caméra latérale (à l'ouest) à hauteur d'œil ; Céleste court de profil, la lettre levée dans la main droite (côté opposé à la caméra : le bras ne cache pas le visage), de la droite vers la gauche du cadre, et SORT du cadre vers le maire (hors champ, à -z) ; le maire n'est pas dans ce plan
			const z = -2.0 - 3.1 * d * lis(k01(d, 0, 0.3)), vit = lis(k01(d, 0, 0.3)), P0: V3 = [-0.6, H, z];
			return <TientPose p={cel(t, {pos: P0, lacet: 190, qui: "celeste", expr: "determine", a: {...courseDouce(t, vit), brasD: [130, 14, 36, 0, 0], cou: [-4, -20, 0]}, parties: VIF.souffle})} cote={-1} loc={[0, -0.3, 0]} echelle={1.25}><group position={[0, 0.7, 0]} rotation={[0, rad(LET16), 0]}><LettrePliee /></group></TientPose>;}},
	{n: "16b", t: T.p16b, ecl: E.haut, vue: {de: [-5.4, H + 3.4, -3.4], vers: [-0.5, H + 2.7, -12.2], a: [-4.6, H + 3.2, -4.2], aVers: [-0.6, H + 2.7, -12.2], fov: 56, flou: 3}, lieu: lh(), sujet: [0.3, H + 2.8, -11.8], rayon: 3.8,
		jeu: ({t, d, dur}) => {   // v6 : le maire SEUL dans le cadre (Céleste hors champ), la lettre dans les mains sous le menton ; `mepris` -> `surpris` vers 60 % du plan (fondu) ; il s'assoit sur « s'est assis » (plus de poussière)
			const tS = M(15, "s'est"), s = lis(k01(t, tS, tS + 0.45)), P0: V3 = [-0.4, H, -12.4], sit = {jambeD: [-88 * s, 88 * s, 0, 4], jambeG: [-88 * s, 88 * s, 0, 4]}, c = plus(P0, [dev(18), 1.05], [UP, mx(2.6, 1.1, s)]);
			logObj("objet", "lettre16b", [plus(c, [UP, 0.78], [droite(18), -0.55]), plus(c, [UP, 0.78], [droite(18), 0.55])], 0.05);
			return <><Tient2 p={maire(t, {pos: P0, lacet: 18, expr: [[0, "mepris"], [T.p16b + 0.6 * dur, "surpris"]] as never, a: {...sit, racine: [AU_SOL * s, 0, 0], cou: [mx(14, 12, s), 0, 0]} as Angles4, parties: VIF.haut})} T1={plus(c, [droite(18), -0.8])} T2={plus(c, [droite(18), 0.8])} />
				<group position={plus(c, [dev(18), 0.2])} rotation={[rad(-18), rad(18), 0]}><group scale={0.6}><PremiereLettre deplie={1} /></group></group></>;}},
	{n: "16d", t: T.p16d, ecl: E.haut, vue: {de: [1.8, H + 2.4, -2.6], vers: [-0.2, H + 2.7, -12.4], a: [1.5, H + 2.3, -4.0], aVers: [-0.25, H + 2.7, -12.4], fov: 33, flou: 3}, lieu: lh(), sujet: [-0.4, H + 2.7, -12.4], rayon: 2.4, kf: lineaire,
		jeu: ({t, d}) => {const P0: V3 = [-0.4, H, -12.4], c = plus(P0, [dev(18), 1.25], [UP, 1.15]), tr: V3 = [0.025 * sin(t * 31), 0.03 * sin(t * 27 + 1), 0];
			const p = {...maire(t, {pos: P0, lacet: 18, expr: "triste", a: {...POSE_ASSISE, racine: [AU_SOL, 0, 0], cou: [-9, 0, 0], taille: [0, 0, 0]}, humeur: "triste", vif: 0.7}), ...maireQuiPleure(t, 1.5, true, 2.8)} as AcT;
			const q = tendre(tendre(p, 1, v3(plus(c, [droite(18), -0.8], [tr, 1]))), -1, v3(plus(c, [droite(18), 0.8], [tr, 1])));
			return <><Ac {...q} /><group position={plus(c, [tr, 1], [dev(18), 0.3])} rotation={[rad(-14), rad(18), 0]}><group scale={0.62}><PremiereLettre deplie={1} /></group></group></>;}},
	// ======================================== ligne 16 : le seau redescend, la 601e lettre
	{n: "17a", t: T.p17a, ecl: E.dedans, vue: {de: [2.4, 35.6, 5.0], vers: [0.9, 35.4, 0], a: [2.4, 32.8, 5.0], aVers: [0.9, 32.6, 0], fov: 52, flou: 0}, lieu: lb({vue: "dedans"}), sujet: null, kf: lineaire, corde: true,
		jeu: ({t, d}) => <group position={[0, mx(36.0, 31.2, lis(k01(d, 0, 1.1))), 0]}><Seau t={t}><group position={[0, 0.1, 0]} rotation={[0.2, 0.6, 0.1]} scale={0.5}><Enveloppe c="#f3ead2" /></group></Seau></group>},
	{n: "17b", t: T.p17b, ecl: E.bas, vue: {de: [-1.5, 3.8, 12.2], vers: [-0.9, 2.9, 0.8], a: [-1.3, 3.6, 11.2], aVers: [-0.9, 2.9, 0.8], fov: 62, flou: 0}, lieu: lb(), sujet: [-0.9, 2.4, 0.8], rayon: 5.5, mathilde: false, corde: true,
		jeu: ({t, d}) => {   // v7 : le seau gris (le même qu'en 17c et 18a) se pose au pied de la corde ; Mathilde (avancée de D17) est juste à côté, Léo respire
			const k = k01(d, 0, 1.1), y = mx(5.5, SEAU_BAS, 1 - Math.pow(1 - k, 2)), ar = d > 0.95;
			return <><MathildeBas2 t={t} pos={FAUT17} humeur="attentif" expr="tendre" />
				<group position={[0, y, 0]}><Seau t={t} balance={d < 0.9 ? 1 : 0}><group position={[0, 0.1, 0]} rotation={[0.2, 0.6, 0.1]} scale={0.5}><Enveloppe c="#f3ead2" /></group></Seau></group>
				<Ac {...leo(t, {pos: [FAUT17[0] - 0.85, 0, FAUT17[2] + 1.3], lacet: 55, expr: "tendre", a: {cou: [6 + 3 * sin(t * 1.3), 12 * sin(t * 0.9), 4 * sin(t * 0.7)], racine: [0, 0, 2.2 * sin(t * 0.8)]}, parties: VIF.souffle})} /></>;}},   // v8 : Léo à gauche de Mathilde (même côté qu'en 17c), de 3/4 vers le seau
	{n: "17c", t: T.p17c, ecl: E.bas, vue: {de: [4.3, 4.4, 9.2], vers: [-2.1, 3.0, 0.7], a: [3.9, 4.3, 8.6], aVers: [-2.1, 3.0, 0.7], fov: 56, flou: 0}, lieu: lb(), sujet: [-2.3, 3.0, 0.8], rayon: 4.2, mathilde: false, corde: true,
		jeu: ({t, d}) => {   // v7 : le MÊME seau gris est resté par terre à sa gauche (SeauPied) ; l'enveloppe crème (plus grande) est déjà dans ses mains, elle se redresse, la tient sous le menton et l'ouvre ; Léo vivant, à 3,4 d'elle, de 3/4
			const FZ = FAUT17, FL = CORDE.fauteuilLacet, lp: V3 = [FZ[0] - 1.9, 0, FZ[2] + 1.6];
			const E0 = Vv(0.0, 2.15, 1.3), E1 = Vv(0.0, 2.45, 1.2), kE = lis(k01(d, 0.1, 0.7)), E2 = E0.clone().lerp(E1, kE), ouvre = 0.7 * lis(k01(d, 0.7, 1.3));
			const kR = lis(k01(d, 0.0, 0.25)), kL = lis(k01(d, 0.0, 0.25));
			const Mi = new THREE.Matrix4().compose(new THREE.Vector3(FAUT17[0], FAUT17[1], FAUT17[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(CORDE.fauteuilLacet), 0)), new THREE.Vector3(1, 1, 1)).invert();
			const S0 = E0.clone().add(new THREE.Vector3(0.25, -0.55, 0.1)), E = S0.clone().lerp(E2, lis(k01(d, 0.3, 0.8)));   // v8 : ~0,3 s où Mathilde se penche vers le seau et en sort l'enveloppe, qui monte ensuite sous son menton
			const TR = E.clone().add(new THREE.Vector3(-0.6, -0.3, 0.05)), TL = E.clone().add(new THREE.Vector3(0.6, -0.3, 0.05));
			const qL = leo(t, {pos: lp, lacet: 75, expr: "tendre", a: {cou: [4 + 3 * sin(t * 1.3), 25 + 8 * sin(t * 0.9), 4 * sin(t * 0.7)], racine: [0, 0, 2.2 * sin(t * 0.8)]}, regard: [0.4, 0.1], parties: VIF.souffle});
			const M4 = new THREE.Matrix4().compose(new THREE.Vector3(FZ[0], FZ[1], FZ[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(FL), 0)), new THREE.Vector3(1, 1, 1));
			const ew = (l: V3) => {const w = new THREE.Vector3(...l).applyMatrix4(M4); return [w.x, w.y, w.z] as V3;};
			logObj("objet", "enveloppe17c", [ew([E.x - 0.8, E.y + 0.5, E.z]), ew([E.x + 0.8, E.y + 0.5, E.z])], 0.05);
			return <><MathildeBas2 t={t} pos={FAUT17} humeur="attentif" expr="tendre" bascule={0} bande={false} objD={null} objG={null} plus={{taille: [mx(14, 2, kE), 0, 0]}} tend={[{cote: -1, T: TR, k: kR}, {cote: 1, T: TL, k: kL}]}
				liens={() => <group position={[E.x, E.y, E.z]} rotation={[0, Math.PI, 0]} scale={1.9}><EnveloppeOuvrable ouvre={ouvre} /></group>} />
				<SeauPied t={t} />
				<Ac {...qL} /></>;}},
	{n: "17d", t: T.p17d, ecl: E.bas, vue: {de: [0.9, 10.7, 9.0], vers: [0.9, 10.2, 1.5], a: [0.9, 10.3, 7.6], aVers: [0.9, 10.0, 1.5], fov: 32, flou: 0}, lieu: lb(), sujet: [0.9, 10.3, 1.7], rayon: 3.4, st: 1280, kf: (k) => Math.min(k, 0.68),
		jeu: ({t}) => <group position={[0.9, 10.75, 1.5]} rotation={[0, 0, rad(1.0 * sin(t * 1.4))]}><Lettre601 s={0.92} /></group>},
	// ======================================== ligne 17 : Enfin.
	{n: "18a", t: T.p18a, ecl: E.bas, vue: {de: [1.8, 3.5, 9.8], vers: [-2.3, 3.0, 0.5], a: [1.5, 3.4, 9.0], aVers: [-2.3, 3.0, 0.5], fov: 50, flou: 3}, lieu: lb(), sujet: [-2.4, 3.0, 0.5], rayon: 3.0, mathilde: false, corde: true,
		jeu: ({t}) => {   // v7 : même seau gris au pied de la corde, à gauche du fauteuil (avancé de D17) ; la feuille est POSÉE sur ses genoux, main gauche posée dessus, stylo dans la main droite qui écrit (va-et-vient en sinus)
			const S = new THREE.Vector3(-0.5, 2.2, 1.3), wx = 0.13 * sin(t * 6.1), wz = 0.07 * sin(t * 3.0 + 1), TR = S.clone().add(new THREE.Vector3(-0.15 + wx, 0.55, 0.15 + wz)), TL = S.clone().add(new THREE.Vector3(0.85, 0.08, 0.0));
			return <><MathildeBas2 t={t} pos={FAUT17} humeur="attentif" expr="determine" bande={false} corbeille={false} objG={null} objD={null} bascule={0} regard={[0.05, 0.45]} plus={{cou: [16 + 1.5 * sin(t * 3.0), -4, 0], taille: [4, 0, 0], brasG: [15, 0, 72, 0, 0], brasD: [15, 0, 72, 0, 0]}}
				tend={[{cote: -1, T: TR, k: 1}, {cote: 1, T: TL, k: 1}]}
				liens={({MD}) => {const pen = MD.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(0, -0.1, 0.12), new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(62), 0, 0)), new THREE.Vector3(1, 1, 1))), tip = new THREE.Vector3(0, -0.8, 0).applyMatrix4(pen);
					logObj("objet", "F:tip18a", [[tip.x, tip.y, tip.z]], 0.05); logObj("objet", "F:feuille18a", [[S.x, S.y, S.z]], 0.05);
					return <><group matrixAutoUpdate={false} matrix={pen}><Stylo s={1.0} /></group>
						<group position={[S.x, S.y, S.z]} rotation={[rad(-90), 0, rad(8)]} scale={0.62}><FeuilleVierge /></group></>;}} />
				<SeauPied t={t} /></>;}},
	{n: "18b", t: T.p18b, ecl: E.bas, vue: {de: [0.4, 10.4, 7.9], vers: [0.4, 10.4, 1.5], a: [0.4, 10.4, 7.2], aVers: [0.4, 10.4, 1.5], fov: 34, flou: 0}, lieu: lb(), sujet: [0.4, 10.4, 1.7], rayon: 3.4, st: 1280, kf: lineaire,
		jeu: ({t, d}) => <group position={[0.4, 10.4, 1.5]}><group rotation={[0, 0, rad(-1.5)]}><FeuilleEnfin s={1.0} /></group>
			<group position={[mx(0.0, 0.95, lis(k01(d, 0.4, 1.7))), mx(-0.55, -0.3, lis(k01(d, 0.4, 1.7))), 0.12]} rotation={[0, 0, rad(-55)]} scale={1.0}><Stylo s={0.9} /></group></group>},
	// ======================================== ligne 18 : tous les soirs, avec mon pot de yaourt
	{n: "19a", t: T.p19a, ecl: E.soir, vue: {de: [-4.4, H + 4.0, -13.0], vers: [1.0, H + 4.1, -1.3], a: [-3.8, H + 4.0, -11.6], aVers: [1.0, H + 4.2, -1.3], fov: 38, flou: 3, far: 1500}, lieu: lh({soleil: SOLEIL_SOIR}), sujet: [1.0, H + 3.0, -1.3], rayon: 3, corde: true,
		jeu: ({t}) => {const S: V3 = [1.0, H + 1.6 + 0.07, -1.3], az = azDe([-4.4, 0, -13.0], [1.0, 0, -1.3]), lac = az + 6;   // v7 : le maire est tourné de 35° vers la droite du cadre : son oreille droite (celle du pot) passe côté opposé à la caméra, le visage est dégagé. v6 : le pot est CONTRE l'oreille (cible de la paume à 1,75 du centre de la tête, côté droit du maire = côté gauche de l'image ; l'avant-bras reste hors du volume de la tête, coude écarté, torsion -90°) ; IK par continuation depuis la pose fixe de la v5, sans contact bras-tête
			const base = merge({nom: "Maire", t, ...MAIRE, pos: S, lacet: lac, expr: "tendre", a: {...ASSIS, brasD: ARM_OREILLE_D as never, cou: [0, 0, -6 + 2 * sin(t * 1.2)], taille: [2, 0, 0]}, parties: VIF.souffle} as AcT);
			const H0 = pointTete(base, [0, 0, 0]), T1: V3 = plus(H0, [droite(lac), 1.75], [UP, -0.3]);
			return <><group position={[1.0, H, -1.3]}><mesh material={mat("#c8a070", 0.7)} position={[0, 1.5, 0]} castShadow><boxGeometry args={[2.6, 0.2, 1.3]} /></mesh>{[-1, 1].map((k) => <mesh key={k} material={mat("#8a5a34", 0.7)} position={[k * 1.1, 0.75, 0]}><boxGeometry args={[0.25, 1.5, 1.1]} /></mesh>)}</group>
				<Tient p={base} cote={-1} T={T1} marge={0} rot={[0, 0, rad(180)]} loc={[0, -0.1, 0]} echelle={1.3} contact rObj={0.5}>{(mp, inv) => <><PotYaourt /><FilYaourt a={[0, 0.66, 0]} b={inv([0.3, H - 16, 0.1])} mou={0.05} r={0.13} /></>}</Tient></>;}},
	{n: "19b", t: T.p19b, ecl: E.bas, vue: gros([-3.2, 3.4, -2.1], 25, 9.8, {fov: 58, flou: 3, dy: 0.2, pas: 0.7}), lieu: lb(), sujet: [-3.55, 3.4, -2.1], rayon: 2.8, mathilde: false, corde: true,
		jeu: ({t}) => {   // v7 : le pot est COLLÉ à son oreille gauche tout le plan : la cible de la paume est recalculée à chaque image depuis la tête réelle (1,25 de son centre, côté gauche du fauteuil), donc aucune dérive
			const plusM = {brasG: ARM_OREILLE_D as never, brasD: [14, 8, 30, 0, 0] as never, cou: [0, 0, 4] as never};
			const sq = squelette4(propsVifDoux({nom: "Mathilde", ...MATHILDE, pos: [0, 0.07, 0.15], lacet: 0, t, a: {...poseTricot(t), ...POSE_ASSISE, ...plusM} as Angles4, humeur: "joyeux", parties: VIF.haut, vif: 0.5, expr: "joie" as never, parle: 0}));
			const H0 = new THREE.Vector3().setFromMatrixPosition(sq.tete), TE = H0.clone().add(new THREE.Vector3(1.55, -0.5, 0.15));
			return <><Lampe p={[-6.4, 0, -4.2]} />
				<MathildeBas2 t={t} humeur="joyeux" expr="joie" bande={false} objD={null} bascule={0} plus={plusM} tend={[{cote: 1, T: TE, k: 1}]}
					objG={<group position={[0, -0.3, 0]} rotation={[0, 0, Math.PI]} scale={1.0}><PotYaourt bande="#e0527a" /></group>} />
				<Ac {...leo(t, {pos: [2.6, 0, -0.8], lacet: -60, expr: "tendre", a: {...pose("penseur", t), ...POSE_ASSISE, racine: [AU_SOL, 0, 0]} as Angles4, parties: VIF.souffle})} /></>;}},
// ======================================== ligne 19 : le bureau du maire
	{n: "20a", t: T.p20a, ecl: E.bureau, vue: {de: P(6.4, 5.6, 5.4), vers: P(1.0, 3.0, -3.2), a: P(5.6, 5.2, 4.6), aVers: P(0.8, 3.1, -3.3), fov: 54, flou: 0, far: 1500}, lieu: lh(), sujet: P(-0.5, 3.0, -3.0), rayon: 3.2, bureau: true,
		jeu: ({t, d}) => {const dj = 0.85, lan = lis(k01(d, dj, dj + 0.4)), P0 = SIEGE_BUREAU, ps = dj + 0.4, u = Math.max(0, d - ps);
			const cor: V3 = P(PIECE.corbeille[0], 2.1, PIECE.corbeille[2]), main = plus(P0, [UP, 2.6], [dev(22), 0.5], [droite(22), -1.7]), lache = d > dj + 0.4;
			const pos: V3 = lache ? [mx(main[0], cor[0], Math.min(1, u / 0.55)), mx(main[1], cor[1], Math.min(1, u / 0.55)) + 2.2 * Math.sin(Math.min(1, u / 0.55) * Math.PI) - (u > 0.55 ? 0 : 0), mx(main[2], cor[2], Math.min(1, u / 0.55))] : main;
			const ub = Math.min(1, Math.max(0, (u - 0.55) / 0.45)), rebond = u > 0.55 ? [cor[0], cor[1] - 0.15 * ub + 0.35 * Math.abs(Math.sin(ub * Math.PI * 1.5)) * (1 - ub), cor[2]] as V3 : pos;   // v7 : la boulette ARRIVE dans la corbeille (petit rebond sur le tas, puis reste)
			return <><Tient p={merge({nom: "Maire", t, ...MAIRE, pos: P0, lacet: 22, expr: "neutre", a: {...POSE_ASSISE, taille: [6, 0, 0], cou: [6, 58 * lis(k01(d, 0.4, 1.0)), 0], brasD: [40, -4, 52, 0, 0]}, parties: VIF.souffle} as AcT)} cote={1}
				T={d < dj ? plus(P0, [UP, 2.5], [dev(22), 1.0], [droite(22), -1.15]) : mixV(plus(P0, [UP, 2.5], [dev(22), 1.0], [droite(22), -1.15]), main, lan)} marge={0} loc={[0, -0.3, 0.2]} echelle={0.5}>{lache ? null : d < 0.65 ? <FactureMairie /> : <Boulette r={0.6} />}</Tient>
				{lache && <group position={rebond}><Boulette r={0.34} /></group>}</>;}},
	{n: "20b", t: T.p20b, ecl: E.bureau, vue: {de: P(-0.3, 4.6, 6.2), vers: P(-0.5, 3.8, -6), a: P(-0.3, 4.6, 5.0), aVers: P(-0.4, 3.85, -6), fov: 46, flou: 0, far: 1500}, lieu: lh(), sujet: P(-1.2, 4.4, -4.1), rayon: 3, bureau: true,
		jeu: ({t, d}) => {const P0 = SIEGE_BUREAU, f = dev(22), feu = P(-1.95, 2.78, -2.45), ecr = plus(feu, [UP, 0.18], [droite(0), 0.1 * sin(d * 7)]);
			return <><Plat p={feu} lac={8}><FeuilleHabitant type="cahier" s={0.9} /></Plat>
				<Tient p={merge({nom: "Maire", t, ...MAIRE, pos: P0, lacet: 22, expr: "sourire", a: {...POSE_ASSISE, taille: [8, 0, 0], cou: [18, 0, 0], brasG: [20, 8, 40, 0, 0]}, parties: VIF.souffle} as AcT)} cote={-1} T={ecr} loc={[0, -0.5, 0.3]} rot={[rad(-60), 0, 0]} echelle={1.3}><Stylo s={1} /></Tient></>;}},
];
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});

// ---------------------------------------------------------------- scène
const W = (q: V3): V3 => [q[0] + CORDE.O[0], q[1] + CORDE.O[1], q[2] + CORDE.O[2]];
const wv = (q: V3) => new THREE.Vector3(...W(q));
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.05), ov = hn(5, 0.07);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: wv(ad(p.vue.de, od)), vers: wv(ad(p.vue.vers, ov)), a: p.vue.a ? wv(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? wv(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, far: p.vue.far ?? 900};
	if (p.secousse) vue.secousse = p.secousse(t);
	const elarg = (getInputProps() as {elargir?: number}).elargir; if (elarg) vue.fov = (vue.fov ?? 40) * elarg;
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cibleCam = vue.aVers ? vue.vers.clone().lerp(vue.aVers, lis(kc)) : vue.vers;
	const sujet = p.sujet === null ? null : p.sujet ? wv(p.sujet) : cibleCam;
	const {cible, ...base} = p.ecl;
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {};
	const ctx: Ctx = {t, d, k, dur: fin - p.t};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...base} cible={cible ? W(cible) : (sujet ?? cibleCam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cibleCam} />
		<group position={CORDE.O}>
			<LieuCorde t={t} treuil {...lieu} soleil={(base.soleil?.dir as V3 | undefined) ?? undefined} />
			{p.bureau && <><PieceBureau t={t} /><MeublesBureau /><CordeSaison2 t={t} /></>}
			{p.corde && <CordeAxe />}
			{pret && p.mathilde && <group position={Array.isArray(p.mathilde) ? p.mathilde : CORDE.fauteuil} rotation={[0, rad(CORDE.fauteuilLacet), 0]}><MathildeAuFauteuil t={t} /></group>}
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{p.jeu(ctx)}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [[["dix-huit", "ans"], "18 ans"], [["six", "cents"], "600"], [["soixante", "ans"], "60 ans"], [["trois", "cents"], "300"], [["six", "cent", "unième"], "601ᵉ"], [["cent"], "100"]];
const JAUNE = /^(nuages|brouillard|corde|lettres?|d'amour|18|600|répondu|croyait|Mathilde|lancées|tressées|chemin|60|réponse|regardée|300|boulanger|baguette|Maman|maths|Papi|100|ballons|Céleste|Léo|première|moustache|seau|601ᵉ|Enfin|yaourt|factures|écrit)$/i;
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot.toLowerCase() === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push(MT[i]);
	}
	return out;
})();
type Bloc = {m: string; debut: number; fin: number; ligne: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne});
	}
	return out;
})();
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = b.m.split(" ").some((w) => JAUNE.test(w.replace(/[.,!?…«»]/g, ""))) ? "#ffd93b" : "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;
/** 8a-8b : souvenir (la corde d'avant la coupure) = légère désaturation et vignette douce. */
const souvenirK = (t: number): number => lis(k01(t, T.p8a, T.p8a + 0.2)) * (1 - lis(k01(t, T.p9a - 0.15, T.p9a)));
const rendu = (t: number) => (
	<SepiaCorde k={sepiaK(t)} souvenir={souvenirK(t)}><div style={{position: "absolute", inset: 0}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene t={t} /></ThreeCanvas>
	</div></SepiaCorde>
);
export const CordeP2: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={null} suite="FIN" titre="Et toi, tu enverrais quoi dans le seau ?" tailleTitre={78} haut={30} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes ; `sansTexte` (image sans sous-titres) ; `figee` = l'image figée de la fin (fond du carton). */
/** Contrôle chiffré (outils/controle_corde2.ts) : le jeu du plan `i` à l'instant `t`, tel que `Scene` le construit (sans lieu ni caméra). */
export const jeuPourControle = (t: number) => {
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t;
	return {plan: p.n, i, vue: p.vue, k: d / (fin - p.t), kc: (p.kf ?? vif)(Math.min(1, d / (fin - p.t))), node: <HumeurCtx.Provider value={humeurDe(t)}>{p.mathilde ? <group position={Array.isArray(p.mathilde) ? p.mathilde : CORDE.fauteuil} rotation={[0, rad(CORDE.fauteuilLacet), 0]}><MathildeAuFauteuil t={t} /></group> : null}{p.jeu({t, d, k: d / (fin - p.t), dur: fin - p.t})}</HumeurCtx.Provider>};
};
export const FAUTEUIL_CTL = {pos: CORDE.fauteuil, lacet: CORDE.fauteuilLacet};
export const N_RELECTURE_CORDE_P2 = PLANS.length * 3;
export const PLANS_CORDE_P2 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureCordeP2: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean; figee?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte, figee}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (figee) {t = T_FIGE; i = N - 1; u = 1;}
	else if (pas) {t = Math.min(t0 + f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
