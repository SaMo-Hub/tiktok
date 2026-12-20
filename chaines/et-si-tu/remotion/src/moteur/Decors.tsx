// Décors et accessoires propres à la chaîne « Et si tu… » (bibliothèque réutilisée d'un épisode à l'autre).
import React from "react";
import * as THREE from "three";
import {aplat, mat} from "./Perso";
import {Arbre, Maison, rbox} from "./Ville";
import {Lit, Piece, Plaque, affiche, papierPeint, parquet} from "./Lieux";
import {asphalte, herbe, toile} from "./Textures";

const rad = THREE.MathUtils.degToRad;
type V3 = [number, number, number];
const rep = (t: THREE.Texture, x: number, y: number) => {t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t;};

/** Sol d'extérieur : herbe à perte de vue + une route (le long de x) et un trottoir. */
export const Exterieur: React.FC<{route?: boolean; children?: React.ReactNode}> = ({route = true, children}) => (
	<group>
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[600, 600]} /><meshStandardMaterial map={rep(herbe(), 60, 60)} roughness={1} /></mesh>
		{route && (<>
			<mesh position={[0, 0.03, 9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[600, 12]} /><meshStandardMaterial map={rep(asphalte(), 60, 2)} roughness={0.95} /></mesh>
			{Array.from({length: 40}, (_, i) => <mesh key={i} position={[(i - 20) * 9, 0.05, 9]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#f4f1e6", 0.9)}><planeGeometry args={[4, 0.35]} /></mesh>)}
			<mesh position={[0, 0.12, 2.2]} receiveShadow castShadow geometry={rbox(600, 0.24, 2.6, 0.05)} material={mat("#ddd6c8", 0.95)} />
		</>)}
		{children}
	</group>
);

/** Car scolaire (long de 15, vers +x). Origine au sol, au centre. */
export const Car: React.FC<{pos: V3; rot?: V3; echelle?: number; passagers?: boolean}> = ({pos, rot = [0, 0, 0], echelle = 1, passagers = true}) => (
	<group position={pos} rotation={rot.map(rad) as V3} scale={echelle}>
		<mesh geometry={rbox(15, 4.6, 4.6, 0.7)} material={mat("#fff6df", 0.5)} position={[0, 3.3, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(15.06, 1.1, 4.66, 0.3)} material={mat("#2fa36b", 0.5)} position={[0, 2.0, 0]} />
		<mesh geometry={rbox(15.04, 0.3, 4.64, 0.1)} material={mat("#f2c230", 0.5)} position={[0, 2.75, 0]} />
		{[-1, 1].map((c) => (<group key={c}>
			{Array.from({length: 6}, (_, i) => <mesh key={i} geometry={rbox(1.7, 1.5, 0.1, 0.2)} material={mat("#8fd0f5", 0.15, 0.15)} position={[-5.6 + i * 2.05, 4.3, c * 2.31]} />)}
			{passagers && Array.from({length: 6}, (_, i) => (<group key={`p${i}`} position={[-5.6 + i * 2.05, 4.05, c * 2.05]}>
				<mesh material={aplat(i % 3 === 1 ? "#c9e8c0" : "#ffffff")}><sphereGeometry args={[0.52, 16, 12]} /></mesh>
				{[-0.17, 0.17].map((x) => <mesh key={x} position={[x, 0.08, c * 0.48]}><sphereGeometry args={[0.075, 10, 8]} /><meshBasicMaterial color="#2a1487" /></mesh>)}
				<mesh position={[0, -0.17, c * 0.49]} scale={[1, 1.3, 0.4]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#2a1487" /></mesh>
			</group>))}
		</group>))}
		<mesh geometry={rbox(0.1, 2.0, 3.9, 0.3)} material={mat("#8fd0f5", 0.15, 0.15)} position={[7.52, 4.0, 0]} />
		<Plaque pos={[7.56, 5.35, 0]} rot={[0, 90, 0]} l={3.4} h={0.6} tex={affiche(["CAR SCOLAIRE"], "#1c1b22", "#ffd23a", 900, 160, false)} cle="car" ep={0.05} emis={0.5} />
		{[-0.9, 0.9].map((z) => <mesh key={z} material={mat("#fff2a8", 0.3, 0.9)} position={[7.55, 1.9, z * 1.7]}><sphereGeometry args={[0.28, 12, 8]} /></mesh>)}
		{[-4.6, 4.4].map((x) => [-1, 1].map((c) => (<group key={`${x}${c}`} position={[x, 1.05, c * 2.1]} rotation={[Math.PI / 2, 0, 0]}>
			<mesh material={mat("#22232b", 0.8)} castShadow><cylinderGeometry args={[1.05, 1.05, 0.7, 22]} /></mesh>
			<mesh material={mat("#c9ccd6", 0.4)} position={[0, c * 0.36, 0]}><cylinderGeometry args={[0.5, 0.5, 0.06, 16]} /></mesh>
		</group>)))}
	</group>
);

/** Collège : grand bâtiment, portail, cour. Façade vers +z, centrée sur `pos`. */
export const College: React.FC<{pos: V3}> = ({pos}) => (
	<group position={pos}>
		<Maison pos={[0, 0, 0]} l={38} h={13} p={14} couleur="#f3e2bd" etages={2} porte="#2f6fb8" volets="#2f6fb8" enseigne={["COLLÈGE JULES VERNE", "#2f6fb8", "#ffffff"]} />
		<mesh position={[0, 0.04, 11]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[46, 20]} /><meshStandardMaterial map={rep(asphalte(), 6, 3)} color="#c9c4bb" roughness={0.95} /></mesh>
		{[-1, 1].map((c) => (<group key={c}>
			<mesh geometry={rbox(1.3, 5.2, 1.3, 0.15)} material={mat("#e9dcc2", 0.9)} position={[c * 7, 2.6, 20.5]} castShadow />
			<mesh geometry={rbox(1.7, 0.4, 1.7, 0.1)} material={mat("#ffffff", 0.7)} position={[c * 7, 5.3, 20.5]} castShadow />
			<mesh geometry={rbox(15, 2.6, 0.5, 0.1)} material={mat("#e9dcc2", 0.9)} position={[c * 15.2, 1.3, 20.5]} castShadow receiveShadow />
			{Array.from({length: 7}, (_, i) => <mesh key={i} geometry={rbox(0.16, 4.2, 0.16, 0.05)} material={mat("#2c3340", 0.5)} position={[c * (1 + i * 0.9), 2.1, 20.5 + c * 0 + (c > 0 ? 0 : 0)]} rotation={[0, 0, 0]} />).filter((_, i) => c < 0 ? i > 3 : i > 3)}
		</group>))}
		<Arbre pos={[-17, 0, 14]} s={1.6} /><Arbre pos={[17, 0, 13]} s={1.7} couleur="#4fae58" />
		{[-3, -1.6, -0.2].map((x, i) => (<group key={i} position={[x + 12, 0, 17.6]} rotation={[0, rad(8), 0]}>
			{[-0.8, 0.8].map((z) => <mesh key={z} position={[0, 0.62, z]} rotation={[0, 0, Math.PI / 2]} material={mat("#22232b", 0.7)}><torusGeometry args={[0.6, 0.08, 8, 22]} /></mesh>)}
			<mesh geometry={rbox(0.1, 0.1, 1.7, 0.03)} material={mat(["#e8453c", "#3f8fd8", "#f2c230"][i], 0.4)} position={[0, 1.0, 0]} rotation={[rad(8), 0, 0]} />
			<mesh geometry={rbox(0.1, 0.9, 0.1, 0.03)} material={mat(["#e8453c", "#3f8fd8", "#f2c230"][i], 0.4)} position={[0, 1.2, 0.8]} />
		</group>))}
	</group>
);

/** Cadran de la molette : graduée de 1 à 100 (ou étiquette « 200 »). */
const cadran = (valeur: number, max: number) => toile(`cadran-${valeur}-${max}`, 512, 512, (g) => {
	g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(256, 256, 246, 0, Math.PI * 2); g.fill();
	g.strokeStyle = "#231a3d"; g.lineWidth = 16; g.stroke();
	const ang = (v: number) => Math.PI * 0.75 + (v / 100) * Math.PI * 1.5;
	for (let v = 0; v <= 100; v += 5) {
		const a = ang(v), r1 = v % 25 === 0 ? 170 : 196;
		g.strokeStyle = v >= 75 ? "#e8453c" : "#231a3d"; g.lineWidth = v % 25 === 0 ? 12 : 6;
		g.beginPath(); g.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1); g.lineTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222); g.stroke();
	}
	g.fillStyle = "#231a3d"; g.font = "900 54px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
	[[1, 0], [25, 25], [50, 50], [75, 75], [100, 100]].forEach(([n, v]) => {const a = ang(v); g.fillText(String(n), 256 + Math.cos(a) * 128, 256 + Math.sin(a) * 128);});
	const a = ang(Math.min(valeur, 104));
	g.strokeStyle = "#e8453c"; g.lineWidth = 20; g.lineCap = "round";
	g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); g.stroke();
	g.fillStyle = "#231a3d"; g.beginPath(); g.arc(256, 256, 34, 0, Math.PI * 2); g.fill();
});
export const Molette: React.FC<{pos: V3; valeur: number; rot?: number}> = ({pos, valeur, rot = 0}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		<mesh geometry={rbox(2.9, 3.5, 0.3, 0.2)} material={mat("#d8d2c6", 0.6)} castShadow />
		<mesh position={[0, 0.25, 0.16]}><circleGeometry args={[1.2, 48]} /><meshStandardMaterial map={cadran(valeur, 100)} roughness={0.6} /></mesh>
		<mesh position={[0, 0.25, 0.3]} rotation={[Math.PI / 2, 0, 0]} material={mat("#3a3f4c", 0.4)} castShadow><cylinderGeometry args={[0.34, 0.4, 0.36, 20]} /></mesh>
		<Plaque pos={[0, -1.36, 0.16]} l={1.7} h={0.5} tex={affiche([valeur > 100 ? "200" : String(valeur)], "#1c1b22", "#ff4a4a", 400, 130, false)} cle="mol" ep={0.04} emis={0.7} />
	</group>
);

export const MAISON_CHAMBRE: V3 = [300, 0, 0];
/** La chambre du fond : lit, molette au mur du fond, plancher rafistolé, cartable enfoncé dans son trou. */
export const ChambreDuFond: React.FC<{valeur: number; trou?: boolean}> = ({valeur, trou = true}) => (
	<Piece origine={MAISON_CHAMBRE} l={22} p={18} mur={papierPeint("#cfe4c8", "#e2f0dc")} murCle="pp-fond" sol={parquet()} solCle="parquet" fenetre="jour">
		<Lit pos={[6, 0, -4.4]} couleur="#3f8fd8" />
		<Molette pos={[-1.6, 4.5, -8.85]} valeur={valeur} />
		<Plaque pos={[-6.6, 6.4, -8.9]} l={3.2} h={2.3} tex={affiche(["★ ★ ★", "CHAMPION"], "#ffd23a", "#3a2a8a", 600, 420)} cle="poster-fond" />
		{/* planches de réparation, toutes différentes */}
		{[[-5, 2.5, 12, "#b98552"], [-2.6, 4.2, -18, "#d9b27c"], [-6.4, 5.1, 30, "#a8703f"], [1.2, 5.6, -8, "#c99b68"], [-3.4, 0.4, 24, "#e0c08f"]].map(([x, z, r, c], i) =>
			<mesh key={i} geometry={rbox(3.2, 0.08, 0.9, 0.03)} material={mat(c as string, 0.8)} position={[x as number, 0.05, z as number]} rotation={[0, rad(r as number), 0]} receiveShadow />)}
		{trou && (<group position={[-3.6, 0, 2.6]}>
			<mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.5, 9]} /><meshBasicMaterial color="#14101e" /></mesh>
			{Array.from({length: 9}, (_, i) => <mesh key={i} geometry={rbox(1.0, 0.1, 0.34, 0.03)} material={mat("#c99b68", 0.8)} position={[Math.cos(i * 0.7) * 1.7, 0.2, Math.sin(i * 0.7) * 1.7]} rotation={[rad(20), -i * 0.7, rad(-28)]} castShadow />)}
			<mesh geometry={rbox(1.7, 1.1, 0.8, 0.25)} material={aplat("#e8453c")} position={[0, -0.05, 0]} rotation={[0, rad(20), rad(8)]} />
		</group>)}
	</Piece>
);
