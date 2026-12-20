// Bureau du maire de « La corde de lettres » partie 2 (v12, 20/12/2026) : une pièce posée dans le vrai monde de `LIEUX.corde`, au sud-est de l'île
// d'en haut (au-dessus de la couche de brouillard, au-delà du bord avant), dont la grande fenêtre regarde vers -z : les maisons pastel de la ville
// des nuages, et, plus près, la DEUXIÈME CORDE de la saison 2 qui descend d'un nuage très haut (tresse bleu pâle et argent, écriture dorée) avec son
// seau pendu juste au-dessus des toits lointains. Repère de la pièce (`PIECE.O` dans le repère local du lieu) : sol à y 0, fenêtre dans le mur z = -6,2,
// fond à z = +6,2, murs latéraux x = ±7, plafond y = 9. Le maire s'assoit derrière le bureau (x -1,2, z -4,5), face à +z.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {toile, alea} from "./Tex4";
import {matUni} from "./Mat4";
import {Seau, matCorde, Effiloche, geoCorde, CORDE} from "./LieuCorde";
import {BureauMaire, CordeNeuve, CorbeilleFactures} from "./ObjetsCorde2";

const rad = THREE.MathUtils.degToRad;
export const PIECE = {O: [24, 70, 34] as V3, fenetre: {cx: 0.5, larg: 4.6, bas: 3.0, haut: 7.6},
	/** place du bureau, du fauteuil du maire (centre de l'assise) et de la corbeille, dans le repère de la pièce */
	bureau: [-1.2, 0, -1.5] as V3, assise: [-1.2, 1.6, -4.1] as V3, corbeille: [2.9, 0, -3.6] as V3,
	/** la corde de la saison 2 : x, z (repère de la pièce → lieu = + O), haut du nuage, y du fond du seau */
	corde2: {x: 2.0, z: -9.5, nuage: 92, seau: 73.5, echelleSeau: 1.3}};
/** repère de la pièce → repère local du lieu */
export const P = (x: number, y: number, z: number): V3 => [PIECE.O[0] + x, PIECE.O[1] + y, PIECE.O[2] + z];

const texPortrait = () => toile("corde2-portrait", 512, 640, (g) => {
	g.fillStyle = "#7a5a3a"; g.fillRect(0, 0, 512, 640);
	const d = g.createRadialGradient(256, 260, 40, 256, 300, 360); d.addColorStop(0, "#c8a878"); d.addColorStop(1, "#6a4a2a"); g.fillStyle = d; g.fillRect(0, 0, 512, 640);
	// buste du maire : redingote sombre, écharpe rouge, chapeau melon, moustache
	g.fillStyle = "#2c2634"; g.beginPath(); g.moveTo(40, 640); g.quadraticCurveTo(60, 430, 256, 420); g.quadraticCurveTo(450, 430, 472, 640); g.fill();
	g.fillStyle = "#c4302a"; g.beginPath(); g.moveTo(180, 430); g.lineTo(256, 560); g.lineTo(332, 430); g.lineTo(300, 420); g.lineTo(256, 470); g.lineTo(212, 420); g.fill();
	g.fillStyle = "#eebc98"; g.beginPath(); g.ellipse(256, 300, 96, 120, 0, 0, 7); g.fill();
	g.fillStyle = "#26222c"; g.beginPath(); g.ellipse(256, 200, 100, 62, 0, Math.PI, 0); g.fill(); g.fillRect(150, 196, 212, 22);
	g.fillStyle = "#3e2c22"; g.beginPath(); g.moveTo(256, 330); g.quadraticCurveTo(190, 320, 160, 292); g.quadraticCurveTo(200, 354, 256, 350); g.quadraticCurveTo(312, 354, 352, 292); g.quadraticCurveTo(322, 320, 256, 330); g.fill();
	g.fillStyle = "#3a2a24"; g.beginPath(); g.ellipse(222, 258, 10, 6, 0, 0, 7); g.ellipse(290, 258, 10, 6, 0, 0, 7); g.fill();
	g.strokeStyle = "#3a2a24"; g.lineWidth = 5; g.beginPath(); g.moveTo(204, 240); g.lineTo(240, 238); g.moveTo(272, 238); g.lineTo(308, 240); g.stroke();
});
const texParquet = () => toile("corde2-parquet", 512, 512, (g) => {
	const r = alea(8); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {g.fillStyle = `hsl(${28 + r() * 6},${48 + r() * 10}%,${42 + r() * 12}%)`; g.fillRect(i * 64, j * 128 + (i % 2) * 64, 64, 128);}
	g.strokeStyle = "rgba(40,20,5,0.5)"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) {g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke();}
	for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {g.beginPath(); g.moveTo(i * 64, j * 64 + (i % 2) * 64); g.lineTo(i * 64 + 64, j * 64 + (i % 2) * 64); g.stroke();}
}, [3.5, 3]);
const Boite: React.FC<{p: V3; s: V3; m: THREE.Material; ombre?: boolean}> = ({p, s, m, ombre = false}) => <mesh material={m} position={p} castShadow={ombre} receiveShadow><boxGeometry args={s} /></mesh>;

/** La pièce (sans le bureau ni le maire) : murs crème à lambris bleu ciel, parquet, grande fenêtre dans le mur z = -6,2, rideaux, portrait officiel, drapeau. Les murs ne projettent pas d'ombre (le soleil entre par le fond, comme dans un rêve). */
export const PieceBureau: React.FC<{t?: number}> = ({t = 0}) => {
	const m = useMemo(() => ({mur: matUni("#f4e8cf", 0.85), lambris: matUni("#8cc4ea", 0.7), moulure: matUni("#fbf6ea", 0.6), parquet: new THREE.MeshStandardMaterial({map: texParquet(), roughness: 0.55}),
		cadre: matUni("#d8b24a", 0.35, 0.6), portrait: new THREE.MeshStandardMaterial({map: texPortrait(), roughness: 0.7}), rideau: matUni("#c8454a", 0.8), rideauF: matUni("#9a2f36", 0.85),
		drap: matUni("#ffd23a", 0.8, 0, 0, true), mat: matUni("#d8d0c8", 0.5, 0.4), seuil: matUni("#fbf6ea", 0.5), tapis: matUni("#a8323a", 0.9)}), []);
	const F = PIECE.fenetre, x0 = F.cx - F.larg / 2, x1 = F.cx + F.larg / 2, ZW = -6.2;
	return (<group position={PIECE.O}>
		<Boite p={[0, -0.15, 0]} s={[14.4, 0.3, 12.6]} m={m.parquet} />
		<Boite p={[0, 9.15, 0]} s={[14.4, 0.3, 12.6]} m={m.mur} />
		{/* mur du fond et murs latéraux */}
		<Boite p={[0, 4.5, 6.3]} s={[14.4, 9, 0.2]} m={m.mur} />
		<Boite p={[-7.1, 4.5, 0]} s={[0.2, 9, 12.6]} m={m.mur} /><Boite p={[7.1, 4.5, 0]} s={[0.2, 9, 12.6]} m={m.mur} />
		{/* mur de la fenêtre : 4 pans autour de l'ouverture */}
		<Boite p={[(-7.2 + x0) / 2, 4.5, ZW - 0.1]} s={[x0 + 7.2, 9, 0.2]} m={m.mur} />
		<Boite p={[(7.2 + x1) / 2, 4.5, ZW - 0.1]} s={[7.2 - x1, 9, 0.2]} m={m.mur} />
		<Boite p={[F.cx, F.bas / 2, ZW - 0.1]} s={[F.larg, F.bas, 0.2]} m={m.mur} />
		<Boite p={[F.cx, (F.haut + 9) / 2, ZW - 0.1]} s={[F.larg, 9 - F.haut, 0.2]} m={m.mur} />
		{/* lambris bleu ciel (bas des murs) et moulure */}
		<Boite p={[-7.0, 1.5, 0]} s={[0.2, 3, 12.4]} m={m.lambris} /><Boite p={[7.0, 1.5, 0]} s={[0.2, 3, 12.4]} m={m.lambris} /><Boite p={[0, 1.5, 6.1]} s={[14, 3, 0.2]} m={m.lambris} />
		<Boite p={[(-7 + x0) / 2, 1.5, ZW + 0.1]} s={[x0 + 7, 3, 0.2]} m={m.lambris} /><Boite p={[(7 + x1) / 2, 1.5, ZW + 0.1]} s={[7 - x1, 3, 0.2]} m={m.lambris} />
		<Boite p={[-6.9, 3.05, 0]} s={[0.25, 0.12, 12.4]} m={m.moulure} /><Boite p={[6.9, 3.05, 0]} s={[0.25, 0.12, 12.4]} m={m.moulure} /><Boite p={[0, 3.05, 6.0]} s={[14, 0.12, 0.25]} m={m.moulure} />
		<Boite p={[(-7 + x0) / 2, 3.05, ZW + 0.1]} s={[x0 + 7, 0.12, 0.25]} m={m.moulure} /><Boite p={[(7 + x1) / 2, 3.05, ZW + 0.1]} s={[7 - x1, 0.12, 0.25]} m={m.moulure} />
		{/* encadrement blanc de la fenêtre et appui */}
		<Boite p={[x0 - 0.12, (F.bas + F.haut) / 2, ZW + 0.05]} s={[0.24, F.haut - F.bas + 0.24, 0.34]} m={m.moulure} /><Boite p={[x1 + 0.12, (F.bas + F.haut) / 2, ZW + 0.05]} s={[0.24, F.haut - F.bas + 0.24, 0.34]} m={m.moulure} />
		<Boite p={[F.cx, F.haut + 0.12, ZW + 0.05]} s={[F.larg + 0.5, 0.24, 0.34]} m={m.moulure} /><Boite p={[F.cx, F.bas - 0.1, ZW + 0.12]} s={[F.larg + 0.7, 0.2, 0.7]} m={m.seuil} />
		{/* rideaux rouges noués de chaque côté (ne cachent pas la fenêtre) */}
		{[-1, 1].map((k) => <group key={k} position={[F.cx + k * (F.larg / 2 + 0.55), 0, ZW + 0.4]}>
			<mesh material={m.rideau} position={[0, 4.6, 0]} castShadow><boxGeometry args={[0.8, 6.2, 0.3]} /></mesh>
			{[-0.22, 0.05, 0.28].map((x, i) => <mesh key={i} material={m.rideauF} position={[x * k, 4.6, 0.17]}><boxGeometry args={[0.07, 6.1, 0.06]} /></mesh>)}
			<mesh material={m.cadre} position={[0, 3.0, 0.2]}><torusGeometry args={[0.45, 0.05, 6, 14]} /></mesh>
		</group>)}
		<mesh material={m.cadre} position={[F.cx, F.haut + 0.6, ZW + 0.4]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, F.larg + 2.2, 8]} /></mesh>
		{/* portrait officiel du maire (mur de gauche) et drapeau (mur de droite) */}
		<group position={[5.2, 5.4, ZW + 0.12]}><mesh material={m.cadre}><boxGeometry args={[2.4, 3.0, 0.12]} /></mesh><mesh material={m.portrait} position={[0, 0, 0.07]}><planeGeometry args={[2.0, 2.6]} /></mesh></group>
		<group position={[-4.5, 0, ZW + 0.7]}><mesh material={m.mat} position={[0, 3.5, 0]}><cylinderGeometry args={[0.05, 0.05, 7, 8]} /></mesh>
			<mesh material={m.mat} position={[0, 7.05, 0]}><sphereGeometry args={[0.12, 8, 6]} /></mesh>
			<mesh material={m.drap} position={[0.95, 6.35 + Math.sin(t * 1.4) * 0.03, 0]}><planeGeometry args={[1.8, 1.2]} /></mesh></group>
		<mesh material={m.tapis} position={[-0.6, 0.02, -1.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7.2, 5.4]} /></mesh>
	</group>);
};
/** Le bureau, le fauteuil et la corbeille à leur place dans la pièce. */
export const MeublesBureau: React.FC<{lampe?: number; boulettes?: number}> = ({lampe = 1, boulettes = 14}) => (<group position={PIECE.O}>
	<group position={PIECE.bureau}><BureauMaire lampe={lampe} /></group>
	<group position={PIECE.corbeille}><CorbeilleFactures n={boulettes} s={1.2} /></group>
</group>);

/** La deuxième corde (saison 2) : tresse bleu pâle et argent descendue d'un très gros nuage, seau pendu au bout au-dessus des toits lointains ; se balance doucement. */
export const CordeSaison2: React.FC<{t?: number}> = ({t = 0}) => {
	const c = PIECE.corde2, rayon = 0.45, X = PIECE.O[0] + c.x, Z = PIECE.O[2] + c.z, yBout = c.seau + 1.65 * c.echelleSeau;
	const or = useMemo(() => new THREE.MeshStandardMaterial({color: "#f2b82c", emissive: "#e0a020", emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.5}), []), nuage = useMemo(() => matUni("#fbf8ff", 1, 0, 0.12), []), pastel = useMemo(() => ["#a8d4f0", "#f6e3a0", "#f4c0c8", "#bfe8cf"].map((c) => matUni(c, 0.8)), []), toits = useMemo(() => ["#f29a8a", "#7cc8c0", "#b8a0e0", "#f2b86a"].map((c) => matUni(c, 0.6)), []);
	return (<group>
		<group position={[X, 0, Z]}>
			<CordeNeuve pts={[new THREE.Vector3(0, c.nuage, 0), new THREE.Vector3(0, yBout, 0)]} rayon={rayon} argent />
			{/* fils dorés enroulés sur la tresse (visibles à la taille d'un téléphone) */}
			{[0, 1].map((k) => <mesh key={k} geometry={geoCorde(Array.from({length: 130}, (_, i) => {const y = yBout + i * 0.13, a = (y / 1.7) * Math.PI * 2 + k * Math.PI; return new THREE.Vector3(Math.cos(a) * rayon * 1.02, y, Math.sin(a) * rayon * 1.02);}), 0.06, 0.1, 6)} material={or} />)}
			<group position={[0, c.seau, 0]} scale={c.echelleSeau}><Seau t={t} balance={0.7} /></group>
			{/* petit nuage d'où sort la corde (en haut de la fenêtre) */}
			{[[0, 0.4, 0, 1.5], [-1.3, 0.1, 0.2, 1.1], [1.3, 0.2, -0.2, 1.2], [0.5, 1.0, 0.1, 1.0], [-0.6, 0.8, -0.2, 0.9]].map(([x, y, z, r], i) => <mesh key={i} material={nuage} position={[x, c.nuage + y, z]} scale={[r * 1.2, r * 0.8, r]}><icosahedronGeometry args={[1, 1]} /></mesh>)}
		</group>
		{/* la ville des nuages au loin, sous le seau : un liseré de nuages et 4 toits pastel */}
		<group position={[X + 2.5, -1.6, Z - 26]}>
			{[[-6, 67.4, 0, 3.2], [-1, 67.0, 1, 3.8], [4, 67.6, 0, 3.4], [8.5, 67.3, 1, 2.8], [-9.5, 67.5, 0, 2.6]].map(([x, y, z, r], i) => <mesh key={i} material={nuage} position={[x, y, z]} scale={[r * 1.4, r * 0.55, r]}><icosahedronGeometry args={[1, 1]} /></mesh>)}
			{[[-5.5, 3.2, 3.6], [-0.5, 3.8, 4.4], [4.2, 3.0, 3.6], [8.2, 3.4, 3.0]].map(([x, w, h], i) => <group key={i} position={[x, 68.4, 0]}>
				<mesh material={pastel[i % 4]} position={[0, h / 2, 0]}><boxGeometry args={[w, h, w * 0.9]} /></mesh>
				<mesh material={toits[i % 4]} position={[0, h, 0]} rotation={[0, Math.PI / 2, Math.PI / 2]} scale={[1, 1, 0.8]}><cylinderGeometry args={[w * 0.58, w * 0.58, w * 1.05, 14, 1, false, 0, Math.PI]} /></mesh></group>)}
		</group>
	</group>);
};
/** Gros bout de corde coupé qui pend sous la poulie (vue « carte » et gros plans) : ~L de long, rayon `r` (l'ancien fait 0,2), bout effiloché, se balance lentement. */
export const BoutCoupeGros: React.FC<{t?: number; L?: number; r?: number; balance?: number}> = ({t = 0, L = 8.5, r = 0.5, balance = 5}) => {
	const geo = useMemo(() => geoCorde([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -L, 0)], r, 0.1, 14), [L, r]);
	return (<group position={[0, CORDE.haut - 0.35, 0]} rotation={[0, 0, rad(balance * Math.sin(t * 0.9))]}>
		<mesh geometry={geo} material={matCorde()} castShadow receiveShadow />
		<group position={[0, -L, 0]} scale={r / 0.2}><Effiloche p={new THREE.Vector3(0, 0, 0)} d={new THREE.Vector3(0, -1, 0)} graine={11} /></group>
	</group>);
};
