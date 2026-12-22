// Accessoires des personnages de « Le minuteur » (v17/v20). Repères de Perso4 : `extraTete` = centre de la tête (visage +z, rayon 0,6,
// yeux y −0,08, bouche −0,37) ; `extraBuste` = haut des hanches (torse y 0…2, devant z +0,5) ; `objetD` = paume.
import React from "react";
import * as THREE from "three";
import {memoG, memoM, std, rbox} from "./BriquesMinuteur";
import {toile} from "./Tex4";

const rad = THREE.MathUtils.degToRad;

const etoileGeo = () => memoG("mn-etoile", () => {
	const s = new THREE.Shape();
	for (let i = 0; i <= 10; i++) {const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.085 : 0.19; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y);}
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2}); g.translate(0, 0, -0.022); return g;
});
/** Barrettes en étoile jaune (sur les nœuds des couettes par défaut ; `pos` = [x, y, z, lacet en °] pour une autre coiffure). */
export const BarrettesEtoiles: React.FC<{pos?: [number, number, number, number][]}> = ({pos = [[-0.72, 0.4, 0.14, -52], [0.72, 0.4, 0.14, 52]]}) => {
	const m = memoM("mn-barrette", () => new THREE.MeshStandardMaterial({color: "#ffd227", roughness: 0.35, emissive: "#6a4a00", emissiveIntensity: 0.5}));
	return (<group>{pos.map(([x, y, z, a], i) => <mesh key={i} geometry={etoileGeo()} material={m} position={[x, y, z]} rotation={[rad(-8), rad(a), rad(x < 0 ? 10 : -10)]} />)}</group>);
};
/** Casque de vélo d'enfant (extraTete) : coque au-dessus des sourcils, aérations, sangles sous le menton. */
export const CasqueVelo: React.FC<{c?: string}> = ({c = "#2fb4c8"}) => {
	const coque = memoG("mn-velo", () => new THREE.SphereGeometry(0.76, 36, 16, 0, Math.PI * 2, 0, rad(78)));
	const bord = memoG("mn-velo-b", () => {const g = new THREE.TorusGeometry(0.743, 0.045, 8, 48); g.rotateX(Math.PI / 2); return g;});
	const m = std(c, 0.35), noir = std("#22262e", 0.7);
	return (<group>
		<group position={[0, 0.15, -0.03]} scale={[1.08, 1.04, 1.14]}>
			<mesh geometry={coque} material={m} castShadow /><mesh geometry={bord} material={std("#f4f6f8", 0.5)} position={[0, 0.158, 0]} />
			{[-0.3, 0, 0.3].map((x) => [-30, 12, 50].map((a) => <mesh key={`${x}${a}`} geometry={rbox(0.11, 0.06, 0.26, 0.03)} material={noir} position={[x, Math.cos(rad(a)) * Math.sqrt(0.578 - x * x), Math.sin(rad(a)) * Math.sqrt(0.578 - x * x)]} rotation={[rad(a), 0, -x * 0.9]} />))}
		</group>
		{[-1, 1].map((k) => <mesh key={k} geometry={rbox(0.05, 0.82, 0.03, 0.012)} material={noir} position={[k * 0.5, -0.24, 0.4]} rotation={[0, k * rad(52), k * rad(-26)]} />)}
		<mesh geometry={rbox(0.5, 0.05, 0.05, 0.02)} material={noir} position={[0, -0.6, 0.5]} />
	</group>);
};
/** Rides douces dessinées (pattes d'oie, sillons du sourire) pour une personne âgée souriante, posées sur la tête. */
export const RidesDouces: React.FC = () => {
	const trait = (cle: string, k: number, arcs: number[][]) => memoM(`mn-ride-${cle}${k}`, () => new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, opacity: 0.95, map: toile(`mn-ride-${cle}${k}`, 64, 64, (g) => {
		g.strokeStyle = "#9a5c48"; g.lineWidth = 4; g.lineCap = "round";
		for (const [x0, y0, cx, cy, x1, y1] of arcs) {g.beginPath(); g.moveTo(k > 0 ? x0 : 64 - x0, y0); g.quadraticCurveTo(k > 0 ? cx : 64 - cx, cy, k > 0 ? x1 : 64 - x1, y1); g.stroke();}
	})}));
	const geo = memoG("mn-ride", () => new THREE.PlaneGeometry(0.2, 0.2));
	const pose = (az: number, y: number, m: THREE.Material, cle: string) => <mesh key={cle} geometry={geo} material={m} position={[Math.sin(rad(az)) * 0.609, y, Math.cos(rad(az)) * 0.609]} rotation={[0, rad(az), 0]} />;
	return (<group>{[-1, 1].flatMap((k) => [
		pose(k * 52, -0.1, trait("oie", k, [[10, 26, 30, 22, 52, 10], [10, 32, 32, 34, 56, 32], [10, 38, 30, 44, 50, 56]]), `o${k}`),
		pose(k * 21, -0.34, trait("sillon", k, [[18, 6, 46, 26, 48, 58]]), `s${k}`),
	])}</group>);
};
/** Joues roses (deux taches douces posées sur les pommettes). */
export const JoueRose: React.FC = () => {
	const m = memoM("mn-joue", () => new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, opacity: 0.55, map: toile("mn-joue", 64, 64, (g) => {const d = g.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, "rgba(240,110,120,0.95)"); d.addColorStop(1, "rgba(240,110,120,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64);})}));
	const geo = memoG("mn-joue", () => new THREE.PlaneGeometry(0.22, 0.13));
	return (<group>{[-1, 1].map((s) => {const az = s * rad(39); return <mesh key={s} geometry={geo} material={m} position={[Math.sin(az) * 0.607, -0.255, Math.cos(az) * 0.607]} rotation={[0, az, 0]} />;})}</group>);
};
/** Couronne de cheveux gris courts autour d'un crâne dégarni (côtés et arrière) : une bande lisse aux bords arrondis. */
export const CouronneCheveux: React.FC<{c?: string}> = ({c = "#8a8078"}) => {
	// coque lisse qui épouse le crâne (rayon 0,6), bombée au milieu et effilée vers les bords : pattes courtes devant les oreilles,
	// plus haute et arrondie à l'arrière
	const m = memoM(`mn-couronne${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.7, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.14}));
	const geo = memoG("mn-couronne2", () => {
		const NA = 72, NV = 12, g = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [];
		for (let i = 0; i <= NA; i++) {
			const u = i / NA, az = rad(66 + 228 * u), bout = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, Math.min(u, 1 - u) * 7 + 0.04) * 0.5)), 0.7), dos = Math.sin(Math.PI * u);
			const milieu = -0.08 + 0.02 * dos, demi = (0.13 + 0.09 * dos) * bout;
			for (let j = 0; j <= NV; j++) {const v = j / NV, r = 0.598 + 0.042 * Math.pow(Math.sin(Math.PI * v), 0.6) * bout + 0.004 * Math.sin(az * 34) * Math.sin(Math.PI * v); pos.push(Math.sin(az) * r, milieu - demi + 2 * demi * v, Math.cos(az) * r);}
		}
		for (let i = 0; i < NA; i++) for (let j = 0; j < NV; j++) {const q = i * (NV + 1) + j; idx.push(q, q + NV + 1, q + 1, q + 1, q + NV + 1, q + NV + 2);}
		g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
	});
	return <mesh geometry={geo} material={m} />;
};
/** Couronne de fleurs blanches et roses (mariée). */
export const CouronneFleurs: React.FC = () => {
	const tige = std("#5a8a4a", 0.8), tore = memoG("mn-cf-t", () => new THREE.TorusGeometry(0.62, 0.035, 8, 48)), petale = memoG("mn-cf-p", () => new THREE.SphereGeometry(0.07, 8, 6));
	const cols = [std("#ffffff", 0.5), std("#f7b6c8", 0.5), std("#fff0b0", 0.5)];
	return (<group position={[0, 0.46, -0.04]} rotation={[rad(-8), 0, 0]}>
		<mesh geometry={tore} material={tige} rotation={[Math.PI / 2, 0, 0]} />
		{Array.from({length: 18}, (_, i) => {const a = i * Math.PI / 9; return <group key={i} position={[Math.sin(a) * 0.63, 0.02, Math.cos(a) * 0.63]}><mesh geometry={petale} material={cols[i % 3]} scale={[1.2, 1, 1.2]} /></group>;})}
	</group>);
};
/** Stéthoscope autour du cou, pavillon sur la poitrine (extraBuste). */
export const Stethoscope: React.FC = () => {
	const tube = std("#2a2e36", 0.5), metal = std("#c8ccd4", 0.25, 0.8);
	const geo = memoG("mn-stetho", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.18, 1.05, 0.56], [-0.3, 1.45, 0.55], [-0.42, 1.85, 0.53], [-0.46, 2.04, 0.35], [-0.4, 2.06, -0.1], [0, 2.07, -0.3], [0.4, 2.06, -0.1], [0.46, 2.04, 0.35], [0.4, 1.8, 0.54], [0.3, 1.4, 0.55], [0.27, 1.15, 0.56]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), 80, 0.035, 8, false));
	const pav = memoG("mn-pav", () => new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20));
	return (<group><mesh geometry={geo} material={tube} /><mesh geometry={pav} material={metal} position={[-0.18, 1.0, 0.57]} rotation={[Math.PI / 2, 0, 0]} />
		<mesh geometry={rbox(0.07, 0.12, 0.05, 0.02)} material={metal} position={[0.27, 1.1, 0.56]} /></group>);
};
/** Dossier médical tenu à la main droite (chemise cartonnée et feuilles). */
export const DossierMain: React.FC = () => (<group position={[0, -0.05, 0.14]} rotation={[rad(-10), 0, rad(4)]}>
	<mesh geometry={rbox(0.9, 1.15, 0.09, 0.02)} material={std("#4a78b0", 0.7)} />
	<mesh geometry={rbox(0.8, 1.04, 0.03, 0.01)} material={std("#fbfaf4", 0.8)} position={[0.03, 0.02, 0.06]} />
	{[0.3, 0.16, 0.02, -0.12, -0.26].map((y) => <mesh key={y} geometry={rbox(0.54, 0.03, 0.01, 0.005)} material={std("#7a808c", 0.9)} position={[0, y, 0.08]} />)}
</group>);
