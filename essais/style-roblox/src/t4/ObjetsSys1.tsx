// Objets et surimpressions propres à « Le Système » partie 1 (a37, 20/12/2026). Additif : rien d'un autre épisode n'est touché.
//  FenetreQuete / Fenetres : fenêtre du Système en 2D (DOM, comme les sous-titres) : cadre néon à coins, fond bleu nuit, balayage, 4 états
//                            (quête bleue, urgente orange qui pulse, échouée rouge qui grésille, réussie + gain qui monte).
//  GlitchPlein             : grésillement plein cadre rouge (tranches, séparation rouge/cyan, bruit) pendant `d` s.
//  Mouche, Baguettes (extraMainD), Assiette (n tartines), PlateauVol (plateau et nourriture en l'air, ralenti par `age`).
import React, {useMemo} from "react";
import * as THREE from "three";
import {AbsoluteFill} from "remotion";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {V3} from "./Decor4";
import {Tartine} from "./AccessoiresSysteme";

const rad = THREE.MathUtils.degToRad;
const POLICE = "Outfit, Arial Black, sans-serif";

// ---------------------------------------------------------------- fenêtre du Système (2D)
export type EtatQuete = "quete" | "urgente" | "echouee" | "reussie";
export type Fen = {t0: number; t1: number; etat: EtatQuete; titre: string; corps?: string[]; recomp?: string; gain?: string; gainT?: number; top?: number; larg?: number; /** vue de dos : miroir et translucide */ miroir?: boolean; /** temps d'apparition de chaque ligne du corps et de la récompense (absolus) */ corpsT?: number[]; recompT?: number};
const COUL: Record<EtatQuete, string> = {quete: "#38d6ff", urgente: "#ff6a2a", echouee: "#ff2a3a", reussie: "#38d6ff"};
const hash = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const backOut = (u: number) => {const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);};
export const FenetreQuete: React.FC<{f: Fen; t: number}> = ({f, t}) => {
	const u = t - f.t0;
	if (u < 0 || t > f.t1) return null;
	const c = COUL[f.etat], W = f.larg ?? 864, top = f.top ?? 170, fr = Math.floor(t * 30);
	const ko = u < 0.2 ? Math.max(0.03, backOut(u / 0.2)) : 1, rest = f.t1 - t, kc = rest < 0.15 ? Math.max(0.03, rest / 0.15) : 1, sy = ko * kc;
	const pulse = f.etat === "urgente" ? 0.65 + 0.35 * Math.sin(t * 15) : 1;
	const jx = f.etat === "echouee" ? (hash(fr) - 0.5) * 16 : 0, jy = f.etat === "echouee" ? (hash(fr + 9) - 0.5) * 6 : 0;
	const coin = (pos: React.CSSProperties, b: React.CSSProperties) => <div style={{position: "absolute", width: 70, height: 70, ...pos, ...b, borderColor: c, borderStyle: "solid", borderWidth: 0, filter: `drop-shadow(0 0 10px ${c})`}} />;
	const gk = f.gain ? Math.min(1, Math.max(0, (u - (f.gainT ?? 0.45)) / 0.8)) : -1;
	const sl = f.etat === "echouee" && hash(fr + 3) > 0.6 ? {top: `${hash(fr + 5) * 80}%`, h: 10 + hash(fr + 6) * 30, dx: (hash(fr + 7) - 0.5) * 60} : null;
	return (
		<AbsoluteFill style={{pointerEvents: "none"}}>
			<div style={{position: "absolute", left: (1080 - W) / 2 + jx, top: top + jy, width: W, transform: `scaleY(${sy}) scaleX(${f.miroir ? -1 : 1})`, transformOrigin: "center", opacity: Math.min(1, 0.4 + ko) * (f.miroir ? 0.42 : 1)}}>
				<div style={{position: "relative", border: `7px solid ${c}`, borderRadius: 18, background: "linear-gradient(180deg, rgba(8,30,62,0.84), rgba(4,14,34,0.88))", padding: "26px 34px 30px",
					boxShadow: `0 0 ${46 * pulse}px ${c}, inset 0 0 ${40 * pulse}px ${c}55`, overflow: "hidden"}}>
					<div style={{position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.07) 0px, rgba(255,255,255,0.07) 2px, transparent 2px, transparent 7px)"}} />
					{sl && <div style={{position: "absolute", left: sl.dx, right: -sl.dx, top: sl.top, height: sl.h, background: "rgba(255,60,80,0.35)"}} />}
					<div style={{fontFamily: POLICE, fontWeight: 900, fontSize: 74, color: c, textAlign: "center", letterSpacing: 4, textShadow: `0 0 22px ${c}, 0 5px 0 rgba(0,0,0,0.5)`, filter: f.etat === "urgente" ? `brightness(${0.85 + 0.3 * pulse})` : undefined}}>{f.titre}</div>
					{f.corps && f.corps.map((l, i) => (f.corpsT && t < f.corpsT[i]) ? null : <div key={i} style={{fontFamily: POLICE, fontWeight: 900, fontSize: 56, lineHeight: 1.12, color: "#ffffff", textAlign: "center", marginTop: i === 0 ? 14 : 2, textShadow: "0 4px 0 rgba(0,0,0,0.45)"}}>{l}</div>)}
					{f.recomp && !(f.recompT && t < f.recompT) && <div style={{fontFamily: POLICE, fontWeight: 900, fontSize: 50, color: "#6dffb0", textAlign: "center", marginTop: 16, textShadow: "0 0 14px #28c870, 0 4px 0 rgba(0,0,0,0.45)"}}>{f.recomp}</div>}
				</div>
				{coin({top: -10, left: -10}, {borderTopWidth: 16, borderLeftWidth: 16, borderTopLeftRadius: 18})}{coin({top: -10, right: -10}, {borderTopWidth: 16, borderRightWidth: 16, borderTopRightRadius: 18})}
				{coin({bottom: -10, left: -10}, {borderBottomWidth: 16, borderLeftWidth: 16, borderBottomLeftRadius: 18})}{coin({bottom: -10, right: -10}, {borderBottomWidth: 16, borderRightWidth: 16, borderBottomRightRadius: 18})}
				{gk >= 0 && gk < 1 && <div style={{position: "absolute", left: 0, right: 0, top: -140 - gk * 60, textAlign: "center", opacity: gk < 0.7 ? 1 : 1 - (gk - 0.7) / 0.3,
					fontFamily: POLICE, fontWeight: 900, fontSize: 108, color: "#6dffb0", WebkitTextStroke: "14px #06240f", paintOrder: "stroke fill", textShadow: "0 0 30px #28ff90", transform: `scale(${0.8 + 0.3 * Math.min(1, gk * 4)})`}}>{f.gain}</div>}
			</div>
		</AbsoluteFill>
	);
};
export const Fenetres: React.FC<{t: number; liste: Fen[]}> = ({t, liste}) => <>{liste.map((f, i) => <FenetreQuete key={i} f={f} t={t} />)}</>;

// ---------------------------------------------------------------- grésillement plein cadre
export const GlitchPlein: React.FC<{t: number; t0: number; d: number}> = ({t, t0, d}) => {
	const u = t - t0;
	if (u < 0 || u > d) return null;
	const fr = Math.floor(t * 30), n = 14, k = 1 - u / d * 0.5;
	return (
		<AbsoluteFill style={{pointerEvents: "none", overflow: "hidden"}}>
			<AbsoluteFill style={{backgroundColor: "#ff1a30", opacity: (0.16 + 0.24 * hash(fr)) * k, mixBlendMode: "screen"}} />
			{Array.from({length: n}, (_, i) => {
				const y = hash(fr * 13 + i) * 96, h = 0.8 + hash(fr * 7 + i * 3) * 5, dx = (hash(fr * 5 + i * 11) - 0.5) * 160, col = i % 3 === 0 ? "rgba(255,40,60,0.55)" : i % 3 === 1 ? "rgba(60,230,255,0.45)" : "rgba(255,255,255,0.5)";
				return <div key={i} style={{position: "absolute", left: dx, right: -dx, top: `${y}%`, height: `${h}%`, backgroundColor: col, mixBlendMode: i % 3 === 2 ? "overlay" : "screen"}} />;
			})}
			{Array.from({length: 26}, (_, i) => <div key={"b" + i} style={{position: "absolute", left: 0, right: 0, top: `${hash(fr * 3 + i * 17) * 100}%`, height: 1 + Math.floor(hash(fr + i) * 3), backgroundColor: "rgba(255,255,255,0.55)"}} />)}
			<AbsoluteFill style={{background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 5px)"}} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- mouche : corps noir, deux ailes translucides qui vibrent
export const Mouche: React.FC<{p: V3; t: number; s?: number; vol?: number; ry?: number}> = ({p, t, s = 1, vol = 1, ry = 0}) => {
	const aile = useMemo(() => new THREE.MeshStandardMaterial({color: "#dfe8f4", transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 0.2, depthWrite: false}), []);
	const noir = useMemo(() => new THREE.MeshStandardMaterial({color: "#0c0c10", roughness: 0.4}), []);
	const bat = vol * Math.sin(t * 140) * 0.9;
	return (<group position={p} scale={s} rotation={[0, ry, 0]}>
		<mesh material={noir} scale={[0.34, 0.3, 0.55]}><sphereGeometry args={[0.5, 10, 8]} /></mesh>
		<mesh material={noir} position={[0, 0.02, 0.32]}><sphereGeometry args={[0.17, 8, 6]} /></mesh>
		{[-1, 1].map((k) => <group key={k} position={[k * 0.16, 0.14, 0.02]} rotation={[0, 0, k * (0.5 + bat)]}><mesh material={aile} position={[k * 0.32, 0, -0.08]} rotation={[Math.PI / 2, 0, k * 0.3]}><planeGeometry args={[0.7, 0.3]} /></mesh></group>)}
	</group>);
};

// ---------------------------------------------------------------- baguettes (deux tiges de bois clair tenues dans la main : -y le long des doigts)
export const Baguettes: React.FC<{serre?: number}> = ({serre = 0}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: "#e8c88a", roughness: 0.6}), []);
	const ec = 0.1 * (1 - serre) + 0.012;
	return (<group position={[0, -0.25, 0.18]}>
		{[-1, 1].map((k) => <mesh key={k} material={m} position={[k * 0.06, -0.95, 0]} rotation={[0, 0, k * ec]} castShadow><boxGeometry args={[0.07, 2.4, 0.07]} /></mesh>)}
	</group>);
};

// ---------------------------------------------------------------- assiette à tartines
export const Assiette: React.FC<{n?: number; s?: number; mordues?: number[]}> = ({n = 3, s = 1, mordues = []}) => {
	const blanc = useMemo(() => new THREE.MeshStandardMaterial({color: "#9cb4cc", roughness: 0.35}), []);
	const pos: [number, number, number, number][] = [[-0.2, 0.09, 0.1, 0.25], [0.18, 0.13, -0.1, -0.35], [0.0, 0.17, 0.18, 0.7]];
	return (<group scale={s}>
		<mesh material={blanc} position={[0, 0.05, 0]} castShadow receiveShadow><cylinderGeometry args={[1.05, 0.8, 0.1, 20]} /></mesh>
		<mesh material={blanc} position={[0, 0.1, 0]}><cylinderGeometry args={[0.72, 0.72, 0.03, 20]} /></mesh>
		{pos.slice(0, n).map(([x, y, z, r], i) => <group key={i} position={[x, y, z]} rotation={[0, r, 0]} scale={0.78}><Tartine cadre="libre" mordue={mordues[i] ?? 0} /></group>)}
	</group>);
};

// ---------------------------------------------------------------- plateau renversé : plateau orange et nourriture en l'air (age en s, ralenti décidé par l'appelant)
export const PlateauVol: React.FC<{p0: V3; dir: V3; age: number}> = ({p0, dir, age}) => {
	const M = useMemo(() => ({tr: new THREE.MeshStandardMaterial({color: "#d8642e", roughness: 0.5}), pain: new THREE.MeshStandardMaterial({color: "#d9a255", roughness: 0.7}),
		rouge: new THREE.MeshStandardMaterial({color: "#c8243a", roughness: 0.4}), vert: new THREE.MeshStandardMaterial({color: "#6aa040", roughness: 0.6}), jaune: new THREE.MeshStandardMaterial({color: "#f0d060", roughness: 0.5}),
		bol: new THREE.MeshStandardMaterial({color: "#f4f2ee", roughness: 0.3}), verre: new THREE.MeshStandardMaterial({color: "#bfe4ff", roughness: 0.1, transparent: true, opacity: 0.7})}), []);
	if (age < 0) return null;
	const g = 7;
	const at = (v: V3, a: number, i = 0): V3 => [p0[0] + (i % 3 - 1) * 0.42 + (dir[0] * 1 + v[0]) * a, p0[1] + 0.12 + (dir[1] + v[1]) * a - 0.5 * g * a * a, p0[2] + ((i >> 1) % 3 - 1) * 0.3 + (dir[2] + v[2]) * a];
	const pieces: [V3, THREE.Material, [number, number, number]][] = [[[0.3, 1.8, 0.4], M.pain, [0.5, 0.18, 0.4]], [[-0.6, 2.4, -0.3], M.rouge, [0.22, 0.22, 0.22]], [[0.8, 2.9, 0.1], M.vert, [0.4, 0.12, 0.3]],
		[[-0.2, 3.3, 0.6], M.jaune, [0.3, 0.2, 0.3]], [[0.5, 2.1, -0.7], M.bol, [0.5, 0.3, 0.5]], [[-0.9, 1.5, 0.2], M.verre, [0.28, 0.5, 0.28]], [[0.1, 3.7, -0.2], M.pain, [0.45, 0.16, 0.3]], [[-0.4, 2.7, 0.9], M.rouge, [0.18, 0.18, 0.18]]];
	return (<group>
		<mesh material={M.tr} position={at([0, 0.6, 0], age)} rotation={[age * 3.4, age * 1.3, age * 5]} castShadow><boxGeometry args={[1.7, 0.09, 1.2]} /></mesh>
		{pieces.map(([v, m, sz], i) => <mesh key={i} material={m} position={at(v, age, i)} rotation={[age * (3 + i), age * (2 + i * 0.6), age * 4]} castShadow><boxGeometry args={sz} /></mesh>)}
	</group>);
};

// ---------------------------------------------------------------- éclat de lumière plein cadre : flash coloré bref
export const Flash: React.FC<{t: number; t0: number; d: number; c?: string; a?: number}> = ({t, t0, d, c = "#fff4d0", a = 0.7}) => {
	const u = t - t0;
	if (u < 0 || u > d) return null;
	return <AbsoluteFill style={{backgroundColor: c, opacity: a * (1 - u / d)}} />;
};
void RoundedBoxGeometry; void rad;

// ---------------------------------------------------------------- fines lignes cyan sur l'avant-bras (extraMainD / extraMainG : l'avant-bras est au-dessus de l'origine, +y)
/** `u` 0…1 : trois impulsions lumineuses courent de la main vers le coude puis s'éteignent ; `force` = intensité. */
export const LignesCyan: React.FC<{u: number; force?: number}> = ({u, force = 1}) => {
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color("#38d6ff").multiplyScalar(3), toneMapped: false, transparent: true}), []);
	if (u <= 0 || u >= 1) return null;
	const env = Math.sin(Math.PI * u);
	mat.opacity = Math.min(1, env * 1.6) * force;
	const faces: [number, number, number, number][] = [[0.52, 0, 0.12, 0], [-0.52, 0, -0.1, 0], [0, 0.52, 0, 0.14], [0, -0.52, 0, -0.1]];
	return (<group>
		{faces.map(([x, z, o], i) => {
			const y0 = 0.15 + (1.3 * ((u * 1.3 + i * 0.12) % 1)), long = 0.55;
			return <group key={i}>
				<mesh material={mat} position={[x || o, y0, z || (i === 2 ? 0.52 : -0.52)]}><boxGeometry args={[x ? 0.035 : 0.05, long, z ? 0.035 : 0.05]} /></mesh>
				<mesh material={mat} position={[x || o + 0.12, 0.2 + 1.4 * u, z || (i === 2 ? 0.52 : -0.52)]}><boxGeometry args={[x ? 0.03 : 0.04, 1.3 * (0.3 + u), z ? 0.03 : 0.04]} /></mesh>
			</group>;
		})}
	</group>);
};

// ---------------------------------------------------------------- miettes qui tombent d'une bouche
export const Miettes: React.FC<{p: V3; age: number; n?: number}> = ({p, age, n = 14}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: "#d9a255", roughness: 0.8}), []);
	if (age < 0 || age > 1.6) return null;
	return <group>{Array.from({length: n}, (_, i) => {const a = hash(i + 1) * 6.28, v = 0.6 + hash(i + 7) * 1.4, d = (hash(i + 3) - 0.3) * 0.25, ta = Math.max(0, age - d);
		return <mesh key={i} material={m} position={[p[0] + Math.cos(a) * v * ta * 0.6, p[1] + 0.8 * ta - 3.2 * ta * ta, p[2] + Math.sin(a) * v * ta * 0.6]} rotation={[ta * 5, ta * 3, 0]}><boxGeometry args={[0.1, 0.07, 0.09]} /></mesh>;})}</group>;
};

// ---------------------------------------------------------------- insert « maquette » de la lame arrêtée entre deux doigts (34a, 34b, 35b)
/** Posé en `p` (milieu des doigts) : avant-bras vertical bleu marine (liseré cyan, poignet gris), main couleur peau, deux gros doigts vers le haut (vide de 0,16),
 *  lame d'acier à l'horizontale le long de z (épaisseur 0,08 en x, hauteur 0,36, longueur 3,3 ; part vers −z, dépasse de 0,3 vers +z) avec un liseré doré émissif sur le tranchant. `trem` fait trembler la lame. */
export const InsertLame: React.FC<{p: V3; t?: number; trem?: number}> = ({p, t = 0, trem = 0}) => {
	const G = useMemo(() => ({main: new RoundedBoxGeometry(0.9, 0.7, 0.9, 3, 0.14), doigt: new RoundedBoxGeometry(0.26, 0.75, 0.3, 3, 0.1)}), []);
	const M = useMemo(() => ({
		peau: new THREE.MeshStandardMaterial({color: "#fcdfd0", roughness: 0.65}), marine: new THREE.MeshStandardMaterial({color: "#1f2a46", roughness: 0.7}),
		cyan: new THREE.MeshBasicMaterial({color: new THREE.Color("#38d6ff").multiplyScalar(2.5), toneMapped: false}), gris: new THREE.MeshStandardMaterial({color: "#8e96a6", roughness: 0.8}),
		acier: new THREE.MeshStandardMaterial({color: "#d4dce8", roughness: 0.28, metalness: 0.6}), or: new THREE.MeshBasicMaterial({color: new THREE.Color("#ffcf4a").multiplyScalar(2.6), toneMapped: false}),
	}), []);
	const dx = trem * 0.02 * Math.sin(t * 83), roll = trem * rad(1.5) * Math.sin(t * 71);
	return (<group position={p}>
		<mesh material={M.marine} position={[0, -1.875, 0]} castShadow><boxGeometry args={[0.9, 1.6, 0.9]} /></mesh>
		<mesh material={M.gris} position={[0, -1.2, 0]}><boxGeometry args={[0.94, 0.25, 0.94]} /></mesh>
		<mesh material={M.cyan} position={[0, -1.475, 0]}><boxGeometry args={[0.93, 0.06, 0.93]} /></mesh>
		<mesh geometry={G.main} material={M.peau} position={[0, -0.725, 0]} castShadow />
		{[-1, 1].map((k) => <mesh key={k} geometry={G.doigt} material={M.peau} position={[k * 0.21, 0, 0]} castShadow />)}
		<group position={[dx, 0, -1.35]} rotation={[0, 0, roll]}>
			<mesh material={M.acier} castShadow><boxGeometry args={[0.08, 0.36, 3.3]} /></mesh>
			<mesh material={M.or} position={[0, 0.19, 0]}><boxGeometry args={[0.1, 0.03, 3.3]} /></mesh>
		</group>
	</group>);
};
