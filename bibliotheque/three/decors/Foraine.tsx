/** @brique décors — Fête foraine : `GrandeRoue` (roue à nacelles colorées sur deux pieds, ampoules sur la jante, tourne avec `t` ;
 *  `p` = pied, `r` = rayon), `StandForain` (comptoir, poteaux, auvent à rayures `c` et blanc, lots ronds, guirlande d'ampoules ; face +z). */
import React from "react";
import * as THREE from "three";

type V3 = [number, number, number];
// géométries et matériaux partagés au niveau du module : rien n'est recréé quand un plan remonte le décor (fuite mémoire sinon)
const CACHE = new Map<string, unknown>();
const memo = <T,>(cle: string, f: () => T): T => {if (!CACHE.has(cle)) CACHE.set(cle, f()); return CACHE.get(cle) as T;};
const useMat = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => memo(`mat${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, ...o}));
const Lampes: React.FC<{pts: V3[]; r: number; c: string}> = ({pts, r, c}) => {
	const g = memo(`lg${r}`, () => new THREE.SphereGeometry(r, 8, 6));
	const m = memo(`lm${c}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(1.6), toneMapped: false}));
	return <group>{pts.map((p, i) => <mesh key={i} geometry={g} material={m} position={p} />)}</group>;
};
const COULEURS = ["#e8343c", "#f2b21c", "#3f78c4", "#56a84a", "#a878d8", "#ef7aa0"];

export const GrandeRoue: React.FC<{p?: V3; r?: number; t?: number; n?: number}> = ({p = [0, 0, 0], r = 18, t = 0, n = 12}) => {
	const jante = memo(`j${r}`, () => new THREE.TorusGeometry(r, 0.3, 8, 64)), rayon = memo(`ra${r}`, () => new THREE.CylinderGeometry(0.12, 0.12, r, 6));
	const pied = memo(`pi${r}`, () => new THREE.CylinderGeometry(0.45, 0.6, Math.hypot(r + 3, r * 0.5), 10));
	const caisse = memo("caisse", () => new THREE.BoxGeometry(2.8, 2.2, 2)), toit = memo("toit", () => new THREE.ConeGeometry(2.2, 1.1, 4));
	const blanc = useMat("#eef0f4"), rouge = useMat("#d8343c"), mats = COULEURS.map((c) => useMat(c, {roughness: 0.5}));
	const rot = t * 0.12, h = r + 3;
	return (<group position={p}>
		{[-1, 1].flatMap((s) => [-1.6, 1.6].map((z) => <mesh key={`${s}${z}`} geometry={pied} material={blanc} position={[s * r * 0.25, h / 2, z]} rotation={[0, 0, s * Math.atan2(r * 0.5, h)]} />))}
		<group position={[0, h, 0]}>
			<group rotation={[0, 0, rot]}>
				{[-0.9, 0.9].map((z) => <mesh key={z} geometry={jante} material={rouge} position={[0, 0, z]} />)}
				{Array.from({length: n}, (_, i) => {const a = (i / n) * Math.PI * 2; return <mesh key={i} geometry={rayon} material={blanc} position={[Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0]} rotation={[0, 0, a - Math.PI / 2]} />;})}
				<Lampes pts={Array.from({length: n * 4}, (_, i) => {const a = (i / (n * 4)) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 1.3] as V3;})} r={0.28} c="#ffd890" />
			</group>
			{Array.from({length: n}, (_, i) => {const a = (i / n) * Math.PI * 2 + rot; return <group key={i} position={[Math.cos(a) * r, Math.sin(a) * r - 1.6, 0]}><mesh geometry={caisse} material={mats[i % mats.length]} /><mesh geometry={toit} material={blanc} position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]} /></group>;})}
		</group>
	</group>);
};

export const StandForain: React.FC<{p?: V3; ry?: number; c?: string; s?: number}> = ({p = [0, 0, 0], ry = 0, c = "#e8343c", s = 1}) => {
	const boite = memo("boite", () => new THREE.BoxGeometry(1, 1, 1)), boule = memo("boule", () => new THREE.SphereGeometry(1, 14, 10)), feston = memo("feston", () => new THREE.CylinderGeometry(0.5, 0.5, 0.12, 16, 1, false, Math.PI / 2, Math.PI));
	const blanc = useMat("#faf6ea"), coul = useMat(c), fond = useMat("#7a4a5a"), lots = COULEURS.map((k) => useMat(k, {roughness: 0.5}));
	const B = (pos: V3, taille: V3, m: THREE.Material, rot: V3 = [0, 0, 0]) => <mesh geometry={boite} material={m} position={pos} scale={taille} rotation={rot} castShadow />;
	return (<group position={p} rotation={[0, ry, 0]} scale={s}>
		{B([0, 1.4, 1.6], [7, 2.8, 0.8], coul)}{B([0, 2.92, 1.7], [7.4, 0.25, 1.3], blanc)}{B([0, 3.6, -1.9], [7, 7.2, 0.3], fond)}
		{[-3.4, 3.4].flatMap((x) => [-1.8, 1.8].map((z) => <React.Fragment key={`${x}${z}`}>{B([x, 3.5, z], [0.25, 7, 0.25], blanc)}</React.Fragment>))}
		{Array.from({length: 8}, (_, i) => <React.Fragment key={i}>{B([-3.5 + i, 7.5, 0.5], [1, 0.2, 4.4], i % 2 ? blanc : coul, [0.28, 0, 0])}<mesh geometry={feston} material={i % 2 ? blanc : coul} position={[-3.5 + i, 6.9, 2.6]} rotation={[Math.PI / 2, 0, 0]} /></React.Fragment>)}
		{[2.6, 4.2, 5.6].flatMap((y, j) => Array.from({length: 6}, (_, i) => <mesh key={`${j}-${i}`} geometry={boule} material={lots[(i + j * 2) % lots.length]} position={[-2.6 + i * 1.04, y + 1, -1.4]} scale={[0.42, 0.5, 0.42]} />))}
		<Lampes pts={Array.from({length: 15}, (_, i) => [-3.5 + i * 0.5, 6.75, 2.7] as V3)} r={0.13} c="#ffd890" />
	</group>);
};
