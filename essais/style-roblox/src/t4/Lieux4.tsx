// Lieux de « La lanterne noire » (style t4, 15/12/2026) : lanterne sur socle, chaumière à une seule bougie, rue pavée,
// rempart, quai, le vide, tribune de figurants, chaises, bougies de la salle (éteintes en vague, rallumées en noir).
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {B, BLOC, Bougie, CYL, Flamme, PLAN, V3, lumi, matBois, matCrepi, matPierre} from "./Decor4";
import {mat4} from "./Perso4";
import {alea, bois, dalles, degrade, halo, nuance, toile} from "./Tex4";
import {AnneauxVide, Etoiles, FlammeN4, FlammeNoire, emi} from "./FX4";

const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const OR = () => mat4("#d9a63a", 0.3, 0.7);
const FER = () => mat4("#1d1a22", 0.45, 0.75);

// ---------------------------------------------------------------- la lanterne
export type EtatLanterne = "eteinte" | "noire" | string;
/** Grande lanterne sur socle de pierre : cage de fer forgé, verre, flamme. `etat` = « eteinte », « noire » ou une couleur de flamme. */
export const Lanterne: React.FC<{p?: V3; etat: EtatLanterne; t: number; force?: number; echelle?: number; kNoire?: number}> = ({p = [0, 0, -8], etat, t, force = 1, echelle = 1, kNoire = 1}) => {
	const socle = matPierre("socle", ["#a89878", "#b8a888", "#9a8a6a"], "#5a4c38", [1.4, 0.8], 5);
	const noire = etat === "noire", eteinte = etat === "eteinte", c = noire || eteinte ? "#000000" : etat;
	const verre = useMemo(() => new THREE.MeshPhysicalMaterial({roughness: 0.05, metalness: 0, transparent: true, opacity: 0.3, clearcoat: 1, depthWrite: false}), []);
	verre.color.set(noire ? "#120a22" : eteinte ? "#2a3040" : etat); verre.emissive.set(noire ? "#2a1060" : eteinte ? "#000" : etat); verre.emissiveIntensity = noire ? 0.5 : eteinte ? 0 : 0.35 * force;
	const pulse = 1 + Math.sin(t * 3.1) * 0.05;
	return (
		<group position={p} scale={echelle}>
			<mesh material={socle} position={[0, 0.3, 0]} castShadow receiveShadow><cylinderGeometry args={[1.75, 2.1, 0.6, 8]} /></mesh>
			<mesh material={socle} position={[0, 1.7, 0]} castShadow receiveShadow><cylinderGeometry args={[0.95, 1.55, 2.2, 8]} /></mesh>
			<mesh material={OR()} position={[0, 2.85, 0]} castShadow><cylinderGeometry args={[1.35, 1.1, 0.22, 8]} /></mesh>
			<mesh material={FER()} position={[0, 3.05, 0]} castShadow><cylinderGeometry args={[1.25, 1.25, 0.18, 8]} /></mesh>
			{Array.from({length: 6}, (_, i) => {const a = (i / 6) * Math.PI * 2; return <mesh key={i} geometry={BLOC} material={FER()} position={[Math.cos(a) * 1.15, 4.55, Math.sin(a) * 1.15]} rotation={[0, -a, 0]} scale={[0.14, 3.0, 0.2]} castShadow />;})}
			<mesh position={[0, 6.05, 0]} material={FER()} castShadow><cylinderGeometry args={[1.28, 1.28, 0.2, 8]} /></mesh>
			<mesh position={[0, 6.7, 0]} material={FER()} castShadow><coneGeometry args={[1.35, 1.2, 8]} /></mesh>
			<mesh position={[0, 7.4, 0]} material={OR()}><icosahedronGeometry args={[0.22, 0]} /></mesh>
			<mesh position={[0, 7.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={OR()}><torusGeometry args={[0.38, 0.07, 5, 10]} /></mesh>
			<mesh position={[0, 4.55, 0]} material={verre}><cylinderGeometry args={[1.08, 1.08, 2.95, 12]} /></mesh>
			{!noire && !eteinte && (<>
				<group position={[0, 3.75, 0]} scale={[pulse, pulse * (1 + Math.sin(t * 11) * 0.06), pulse]}>
					<mesh material={lumi(c, 2.4)} position={[0, 0.7, 0]} scale={[0.62, 1.05, 0.62]}><icosahedronGeometry args={[1, 1]} /></mesh>
					<mesh material={lumi("#fff6d8", 3.2)} position={[0, 0.5, 0]} scale={[0.34, 0.62, 0.34]}><icosahedronGeometry args={[1, 1]} /></mesh>
				</group>
				<sprite position={[0, 4.6, 0]} scale={[5 * pulse, 5 * pulse, 1]}><spriteMaterial map={halo()} color={c} transparent opacity={0.3 * Math.min(1.4, force)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
				<pointLight position={[0, 5, 1.3]} color={c} intensity={42 * force * pulse} distance={38} decay={1.6} />
			</>)}
			{noire && <FlammeNoire p={[0, 3.3, 0]} h={2.5} r={0.62} t={t} k={kNoire} lumiere={22 * force} seed={3} />}
			{eteinte && <mesh material={mat4("#2a2420", 0.9)} position={[0, 3.35, 0]} scale={[0.12, 0.5, 0.12]}><cylinderGeometry args={[1, 1, 1, 6]} /></mesh>}
		</group>
	);
};

// ---------------------------------------------------------------- bougies de la salle
/** Cire ivoire : stries verticales et coulures plus claires, goutte sombre au bord haut. */
const matCire = (() => {let m: THREE.Material | null = null; return () => (m ??= new THREE.MeshStandardMaterial({roughness: 0.5, map: toile("cire", 128, 256, (g) => {
	const r = alea(41), d = g.createLinearGradient(0, 0, 128, 0); d.addColorStop(0, "#d9cfb2"); d.addColorStop(0.35, "#f6efd8"); d.addColorStop(0.7, "#efe6c8"); d.addColorStop(1, "#c9bf9f");
	g.fillStyle = d; g.fillRect(0, 0, 128, 256);
	for (let i = 0; i < 9; i++) {const x = r() * 128, w = 5 + r() * 8, h = 50 + r() * 150; g.fillStyle = `rgba(255,252,236,${0.5 + r() * 0.4})`; g.beginPath(); g.roundRect(x, 0, w, h, w / 2); g.fill(); g.fillStyle = "rgba(150,130,90,0.25)"; g.fillRect(x + w, 0, 1.5, h);}
	g.fillStyle = "rgba(120,100,60,0.3)"; g.fillRect(0, 0, 128, 14);
})}));})();

/** Nuée de bougies de la salle. `etat(i, x, z)` renvoie {v: 0 éteinte … 1 allumée, noir?: flamme noire à liseré violet}. */
export const BougiesSalle: React.FC<{t: number; etat: (i: number, x: number, z: number) => {v: number; noir?: boolean}; n?: number; centre?: V3; etendue?: V3}> = ({t, etat, n = 64, centre = [0, 19, -4], etendue = [34, 6, 50]}) => {
	const pts = useMemo(() => {const r = alea(n * 7); return Array.from({length: n}, () => [r() - 0.5, r() - 0.5, r() - 0.5, r() * 9] as [number, number, number, number]);}, [n]);
	return <>{pts.map(([x, y, z, g], i) => {
		const P: V3 = [centre[0] + x * etendue[0], centre[1] + y * etendue[1] + Math.sin(t * 0.8 + g) * 0.35, centre[2] + z * etendue[2]];
		const e = etat(i, P[0], P[2]);
		return <group key={i} position={P}>
			<mesh geometry={CYL} material={matCire()} position={[0, 0.27, 0]} scale={[0.11, 0.55, 0.11]} castShadow />
			<mesh material={mat4("#2a2018", 0.9)} position={[0, 0.56, 0]} scale={[0.012, 0.07, 0.012]}><cylinderGeometry args={[1, 1, 1, 5]} /></mesh>
			{e.v > 0.02 && (e.noir ? <FlammeN4 p={[0, 0.55, 0]} s={e.v} t={t} g={g} /> : <Flamme p={[0, 0.55, 0]} s={e.v} t={t} g={g} />)}
		</group>;
	})}</>;
};
export const posBougie = (i: number, n = 64, centre: V3 = [0, 19, -4], etendue: V3 = [34, 6, 50]): V3 => {
	const r = alea(n * 7); let q: number[] = [];
	for (let j = 0; j <= i; j++) q = [r() - 0.5, r() - 0.5, r() - 0.5, r() * 9];
	return [centre[0] + q[0] * etendue[0], centre[1] + q[1] * etendue[1], centre[2] + q[2] * etendue[2]];
};

// ---------------------------------------------------------------- chaumière
export const CH0: V3 = [300, 0, 0];
const ciel = (nom: string) => toile(`fen-${nom}`, 256, 320, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 320); d.addColorStop(0, "#0a1450"); d.addColorStop(0.55, "#1c3a9a"); d.addColorStop(1, "#3a5ad0");
	g.fillStyle = d; g.fillRect(0, 0, 256, 320);
	const r = alea(5);
	for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.5})`; const s = 1 + r() * 2.4; g.fillRect(r() * 256, r() * 190, s, s);}
	g.fillStyle = "#f4f0d8"; g.beginPath(); g.arc(188, 70, 24, 0, 7); g.fill();
	g.fillStyle = "rgba(190,190,160,0.5)"; for (const [x, y, rr] of [[180, 62, 6], [196, 78, 5], [190, 58, 3]]) {g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();}
	g.fillStyle = "#0a0e30"; // toits
	for (let i = 0; i < 6; i++) {const x = i * 50 - 10, h = 40 + r() * 40, w = 60 + r() * 20; g.beginPath(); g.moveTo(x, 320); g.lineTo(x, 320 - h); g.lineTo(x + w / 2, 320 - h - 34); g.lineTo(x + w, 320 - h); g.lineTo(x + w, 320); g.fill();}
	g.fillStyle = "#ffcf70"; for (let i = 0; i < 5; i++) g.fillRect(20 + i * 48, 290 - (i % 3) * 18, 7, 9);
});
const tapis = () => toile("tapis-rond", 512, 512, (g) => {
	const cols = ["#8a2a2a", "#d9b46a", "#3a5a7a", "#e8dcc0", "#5a7a3a", "#8a2a2a"];
	g.fillStyle = "#1a1210"; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 12; i++) {g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(256, 256, 250 - i * 20, 0, 7); g.fill();}
	const r = alea(3); for (let i = 0; i < 4000; i++) {g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 2, 2);}
});
/** Chaumière à une seule bougie : crépi ocre, colombages, plancher, tapis rond, table, tabourets, étagère, fenêtre sur la nuit bleue. */
export const Chaumiere: React.FC<{t: number; lumiere?: number; bougie?: boolean}> = ({t, lumiere = 14, bougie = true}) => {
	const [ox] = CH0;
	const mur = matCrepi("choum", "#cf9e5c", [4, 2]), sol = matBois("plancher", "#8a5a30", [4, 3], 7, false), poutre = mat4("#3a2414", 0.85), plafond = matBois("choum-plafond", "#2a1a10", [4, 3], 5);
	const bois = matBois("meuble", "#7a4a24", [1, 1], 4);
	const rondeur = useMemo(() => new THREE.MeshStandardMaterial({map: tapis(), roughness: 1}), []);
	return (
		<group position={[ox, 0, 0]}>
			<mesh geometry={PLAN} material={sol} rotation={[-Math.PI / 2, 0, 0]} scale={[20, 16, 1]} position={[0, 0, -1]} receiveShadow />
			<mesh geometry={PLAN} material={mur} position={[0, 4.5, -8]} scale={[20, 9, 1]} receiveShadow />
			<mesh geometry={PLAN} material={mur} position={[-9.5, 4.5, -1]} rotation={[0, Math.PI / 2, 0]} scale={[16, 9, 1]} receiveShadow />
			<mesh geometry={PLAN} material={mur} position={[9.5, 4.5, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[16, 9, 1]} receiveShadow />
			<mesh geometry={PLAN} material={plafond} position={[0, 9, -1]} rotation={[Math.PI / 2, 0, 0]} scale={[20, 16, 1]} />
			{/* colombages */}
			{[-9, -4.5, 0, 4.5, 9].map((x) => <B key={x} p={[x, 4.5, -7.9]} s={[0.4, 9, 0.3]} m={poutre} />)}
			{[0.3, 4.6, 8.7].map((y) => <B key={y} p={[0, y, -7.88]} s={[20, 0.4, 0.34]} m={poutre} />)}
			{[-8, 0, 8].map((z) => <B key={z} p={[0, 8.6, z]} s={[20, 0.5, 0.5]} m={poutre} />)}
			{[-8, -2.5, 3].map((z) => <React.Fragment key={z}><B p={[-9.4, 4.5, z]} s={[0.3, 9, 0.4]} m={poutre} /><B p={[9.4, 4.5, z]} s={[0.3, 9, 0.4]} m={poutre} /></React.Fragment>)}
			{/* fenêtre sur la nuit bleue */}
			<group position={[-4.2, 5.4, -7.88]}>
				<mesh position={[0, 0, 0.02]} scale={[4.2, 5.2, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={ciel("a")} toneMapped={false} color={new THREE.Color(1.5, 1.5, 1.6)} /></mesh>
				<B p={[0, 0, 0.1]} s={[0.22, 5.4, 0.22]} m={poutre} /><B p={[0, 0.4, 0.1]} s={[4.4, 0.22, 0.22]} m={poutre} />
				{[-2.2, 2.2].map((x) => <B key={x} p={[x, 0, 0.1]} s={[0.3, 5.6, 0.3]} m={poutre} />)}
				{[-2.7, 2.7].map((y) => <B key={y} p={[0, y, 0.1]} s={[4.7, 0.3, 0.3]} m={poutre} />)}
				<B p={[0, -2.85, 0.4]} s={[5, 0.3, 0.8]} m={bois} />
			</group>
			{/* tapis, table, tabourets */}
			<mesh material={rondeur} position={[0, 0.03, 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[4.8, 48]} /></mesh>
			<group position={[0, 0, -2.3]}>
				<B p={[0, 3.45, 0]} s={[6, 0.3, 3.2]} m={bois} />
				{[[-2.7, -1.3], [2.7, -1.3], [-2.7, 1.3], [2.7, 1.3]].map(([x, z], i) => <B key={i} p={[x, 1.65, z]} s={[0.35, 3.3, 0.35]} m={bois} />)}
				{bougie && <Bougie p={[1.0, 3.6, 0.5]} h={0.7} t={t} lumiere={lumiere} />}
				<B p={[1.0, 3.62, 0.5]} s={[0.7, 0.07, 0.7]} m={mat4("#c79a3a", 0.35, 0.6)} />
			</group>
			{[[-3.9, -3.9, 0], [3.5, -1.2, 0], [-5.4, 1.8, 0]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]}><B p={[0, 2.5, 0]} s={[1.5, 0.3, 1.5]} m={bois} />{[[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].map(([a, b], j) => <B key={j} p={[a, 1.2, b]} s={[0.2, 2.4, 0.2]} m={bois} />)}</group>))}
			{/* étagère à bougies éteintes, pots (mur du fond, à droite) */}
			<group position={[6.2, 0, -7.5]}>
				<B p={[0, 5.4, 0]} s={[4.4, 0.22, 0.8]} m={bois} /><B p={[0, 7.4, 0]} s={[4.4, 0.22, 0.8]} m={bois} />
				{Array.from({length: 7}, (_, i) => <B key={i} p={[-1.7 + (i % 4) * 1.1, (i < 4 ? 5.95 : 7.95) + (i % 3) * 0.1, 0]} s={[0.5, 0.9 + (i % 3) * 0.2, 0.5]} m={mat4(["#7a8a52", "#a05a3a", "#d8cdb0", "#6a5a8a"][i % 4], 0.8)} />)}
			</group>
			<group position={[-9, 0, 2]}>
				<B p={[0.2, 2, 0]} s={[1.6, 4, 2.6]} m={mat4("#5a3a22", 0.9)} /><B p={[0.2, 4.15, 0]} s={[1.7, 0.2, 2.7]} m={poutre} />
				<B p={[0.7, 4.7, 0]} s={[0.8, 1, 1.6]} m={mat4("#e8dcc0", 0.95)} />
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- rue, rempart, quai
const Maison: React.FC<{p: V3; w?: number; h?: number; d?: number; c?: string; toit?: string; ry?: number}> = ({p, w = 9, h = 11, d = 8, c = "#d9a766", toit = "#7a2e24", ry = 0}) => {
	const mur = useMemo(() => matCrepi("mais" + c, c, [w / 5, h / 5]), [c, w, h]);
	const pou = mat4("#3a2414", 0.85);
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<B p={[0, h / 2, 0]} s={[w, h, d]} m={mur} />
			{Array.from({length: Math.round(w / 2.2) + 1}, (_, i) => <B key={i} p={[-w / 2 + i * (w / Math.round(w / 2.2)), h / 2, d / 2 + 0.05]} s={[0.35, h, 0.2]} m={pou} />)}
			{[h * 0.35, h * 0.7, h].map((y, i) => <B key={i} p={[0, y - 0.1, d / 2 + 0.05]} s={[w + 0.3, 0.4, 0.3]} m={pou} />)}
			{[[-0.25, 0.45], [0.25, 0.45], [-0.25, 0.8], [0.25, 0.8]].map(([x, y], i) => <B key={i} p={[x * w, h * y, d / 2 + 0.1]} s={[1.5, 1.9, 0.2]} m={lumi(i % 2 ? "#ffcf70" : "#6a8ad8", 1.3)} net />)}
			<B p={[0, 1.8, d / 2 + 0.12]} s={[1.9, 3.6, 0.2]} m={mat4("#5a3a22", 0.85)} />
			{[-1, 1].map((c2) => <B key={c2} p={[c2 * w * 0.26, h + 1.6, 0]} s={[w * 0.62, 0.5, d + 1.2]} m={mat4(toit, 0.8)} r={[0, 0, rad(-c2 * 36)]} />)}
		</group>
	);
};
const Fanions: React.FC<{a: V3; b: V3; t: number; n?: number}> = ({a, b, t, n = 9}) => {
	const cols = ["#e8281a", "#ffd23a", "#2a7ae8", "#2fb84a", "#d93aa0"];
	const geo = useMemo(() => {const s = new THREE.Shape(); s.moveTo(-0.45, 0); s.lineTo(0.45, 0); s.lineTo(0, -1.1); s.closePath(); return new THREE.ShapeGeometry(s);}, []);
	return <>{Array.from({length: n}, (_, i) => {
		const u = (i + 0.5) / n, y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 1.2;
		return <mesh key={i} geometry={geo} material={new THREE.MeshStandardMaterial({color: cols[i % 5], side: THREE.DoubleSide, roughness: 0.8})} rotation={[0, 0, Math.sin(t * 2 + i) * 0.1]} position={[a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u]} />;
	})}</>;
};
/** Rue pavée (x = 600) : maisons à colombages, fanions, lanternes de rue. Longue vers -z, caméra du côté +z. */
export const Rue: React.FC<{t: number}> = ({t}) => {
	const pave = useMemo(() => new THREE.MeshStandardMaterial({map: dalles("rue", ["#8a8478", "#9a9488", "#7a7468", "#a09a8c"], "#2a2622", [9, 14]), roughness: 0.9}), []);
	return (
		<group position={[600, 0, 0]}>
			<mesh geometry={PLAN} material={pave} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]} scale={[60, 120, 1]} receiveShadow />
			{[-1, 1].map((c) => [8, -4, -16, -28, -42].map((z, i) => <Maison key={`${c}${z}`} p={[c * 11.5, 0, z]} ry={-c * Math.PI / 2} w={10 + (i % 2) * 2} h={10 + ((i + (c > 0 ? 1 : 0)) % 3) * 2} c={["#d9a766", "#d98a78", "#c8c07a", "#8aa8c8", "#d9b87a"][(i + (c > 0 ? 2 : 0)) % 5]} toit={["#7a2e24", "#3a4a6a", "#5a3a2a"][i % 3]} />))}
			{[8, -4, -16, -28].map((z, i) => <Fanions key={z} a={[-9, 11.5, z]} b={[9, 12.2, z - 6]} t={t + i} />)}
			<mesh geometry={PLAN} material={mat4("#2a5a2a", 1)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -120]} scale={[400, 200, 1]} />
			{/* tours à toits pointus au fond */}
			{[[-9, -90, 26], [8, -94, 34], [0, -86, 42]].map(([x, z, h], i) => <TourLoin key={i} p={[x, 0, z]} h={h} r={4.2} toit={["#8a2a2a", "#2a5a9a", "#8a2a2a"][i]} />)}
			{[[-30, 30, -100], [30, 36, -120], [0, 26, -80]].map(([x, y, z], i) => <Nuage key={i} p={[x, y, z]} s={2.4} couleur="#fff1e0" />)}
			{/* lanterne de rue éteinte */}
			<B p={[-6, 4.5, 2]} s={[0.3, 9, 0.3]} m={FER()} /><B p={[-6, 9.3, 2]} s={[1.1, 1.4, 1.1]} m={mat4("#2a3040", 0.2)} />
		</group>
	);
};
/** Rempart (x = 900) : mur de pierre crénelé, tours rondes, herbe ; la caméra regarde vers -z. */
export const Rempart: React.FC = () => {
	const pi = matPierre("rempart", ["#8a8a96", "#9a9aa6", "#7a7a88", "#a8a09a"], "#2a2832", [14, 3], 7);
	return (
		<group position={[900, 0, 0]}>
			<mesh geometry={PLAN} material={mat4("#4a7a32", 1)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} scale={[300, 160, 1]} receiveShadow />
			<mesh geometry={PLAN} material={mat4("#8a6a44", 1)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 4]} scale={[60, 22, 1]} receiveShadow />
			<B p={[0, 8, -14]} s={[80, 16, 4]} m={pi} />
			{Array.from({length: 19}, (_, i) => <B key={i} p={[-36 + i * 4, 17.1, -14]} s={[2, 2.2, 4]} m={pi} />)}
			{[-30, 30].map((x) => <group key={x} position={[x, 0, -14]}><mesh material={pi} position={[0, 12, 0]} castShadow><cylinderGeometry args={[6, 6.6, 24, 10]} /></mesh><mesh material={mat4("#8a2a2a", 0.8)} position={[0, 28, 0]}><coneGeometry args={[7.6, 9, 10]} /></mesh></group>)}
			<B p={[0, 6, -11.8]} s={[8, 12, 0.5]} m={mat4("#3a2414", 0.9)} />
			{[[-45, 22, -60], [15, 28, -80], [55, 20, -50], [-10, 34, -90]].map(([x, y, z], i) => <Nuage key={i} p={[x, y, z]} s={2.4} couleur="#fff1e0" />)}
			{[[-55, -70], [-20, -90], [30, -85], [62, -70]].map(([x, z], i) => <TourLoin key={i} p={[x, 0, z]} h={24 + (i % 3) * 7} r={4} toit={["#8a2a2a", "#2a5a9a"][i % 2]} />)}
			{[-10, 10].map((x) => <mesh key={x} position={[x, 8, -11.6]}><planeGeometry args={[2.6, 6]} /><meshStandardMaterial color="#b3202a" side={THREE.DoubleSide} roughness={0.9} /></mesh>)}
		</group>
	);
};
/** Quai (x = 1200) : eau, estacade de bois, voilier à voile rayée ; la caméra regarde vers -z. */
export const Quai: React.FC<{t: number}> = ({t}) => {
	const eau = useMemo(() => new THREE.MeshStandardMaterial({color: "#1a6ad0", roughness: 0.18, metalness: 0.2}), []);
	const planches = matBois("quai", "#7a5030", [6, 3], 8, false);
	const voile = useMemo(() => new THREE.MeshStandardMaterial({map: toile("voile", 256, 256, (g) => {g.fillStyle = "#f0ece0"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2a5ac8"; for (let i = 0; i < 4; i++) g.fillRect(0, 30 + i * 64, 256, 20);}), side: THREE.DoubleSide, roughness: 0.9}), []);
	const b = Math.sin(t * 1.2) * 0.35;
	return (
		<group position={[1200, 0, 0]}>
			<mesh geometry={PLAN} material={eau} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -40]} scale={[300, 200, 1]} />
			<B p={[0, 0.5, 6]} s={[60, 1.2, 18]} m={planches} />
			{[-24, -12, 0, 12, 24].map((x) => <B key={x} p={[x, 1.8, -2.4]} s={[0.8, 3.2, 0.8]} m={mat4("#3a2414", 0.9)} />)}
			<Navire p={[-6, 0, -30]} ry={0.12} t={t} />
			{[[-40, 16, -70], [20, 20, -90], [60, 14, -60]].map(([x, y, z], i) => <Nuage key={i} p={[x, y + 18, z]} s={2.2} couleur="#fff1e0" />)}
			{[[-50, -85], [-25, -100], [45, -95]].map(([x, z], i) => <TourLoin key={i} p={[x, 0, z]} h={26 + i * 6} r={4.5} toit={["#8a2a2a", "#2a5a9a", "#8a2a2a"][i]} />)}
		</group>
	);
};

// ---------------------------------------------------------------- le vide
export const VIDE0: V3 = [1500, 0, 0];
/** Le vide : sol noir réfléchissant, anneaux violets qui s'élargissent, étoiles fines. */
export const Vide: React.FC<{t: number; anneaux?: boolean; rose?: number}> = ({t, anneaux = true, rose = 1}) => {
	const sol = useMemo(() => new THREE.MeshStandardMaterial({color: "#030208", roughness: 0.1, metalness: 0.92, transparent: true, opacity: 0.92}), []);
	return (
		<group position={VIDE0}>
			<mesh geometry={PLAN} material={sol} rotation={[-Math.PI / 2, 0, 0]} scale={[400, 400, 1]} receiveShadow />
			{anneaux && <AnneauxVide p={[0, 0.03, 0]} t={t} />}
			<pointLight position={[3.5, 6.5, -6]} color="#ff7ae0" intensity={70 * rose} distance={30} decay={1.6} />
			<pointLight position={[-4.5, 6, 8]} color="#9fc8ff" intensity={55} distance={30} decay={1.6} />
			<Etoiles p={[0, 0, 0]} t={t} />
		</group>
	);
};

// ---------------------------------------------------------------- tribune, chaises
/** Tribune de figurants en blocs simples (têtes cubiques, deux yeux, corps d'une couleur) : InstancedMesh. `exalte` 0…1 = bras levés qui rebondissent. */
export const Tribune: React.FC<{p: V3; ry?: number; rangs?: number; cols?: number; t: number; exalte?: number; seed?: number}> = ({p, ry = 0, rangs = 5, cols = 16, t, exalte = 0, seed = 1}) => {
	const n = rangs * cols, tetes = useRef<THREE.InstancedMesh>(null), corps = useRef<THREE.InstancedMesh>(null), bras = useRef<THREE.InstancedMesh>(null), yeux = useRef<THREE.InstancedMesh>(null);
	const info = useMemo(() => {
		const r = alea(seed * 101), peaux = ["#f1cfae", "#c88a62", "#8a5a3c", "#f4d6bb", "#e9bf98"], hab = ["#b3202a", "#23348c", "#1f6a3a", "#6a2a9a", "#d9a63a", "#2a7a8a", "#8a4a2a", "#444a5a"];
		return Array.from({length: n}, () => ({peau: new THREE.Color(peaux[Math.floor(r() * 5)]), hab: new THREE.Color(hab[Math.floor(r() * 8)]), g: r() * 9, ph: r() * 6}));
	}, [n, seed]);
	useLayoutEffect(() => {
		const o = new THREE.Object3D();
		info.forEach((q, i) => {
			const j = i % cols, k = Math.floor(i / cols), x = (j - cols / 2) * 2.3 + (k % 2) * 1.1, y = 1.4 + k * 1.8, z = -k * 2.4;
			const up = exalte * (0.5 + 0.5 * Math.sin(t * 7 + q.ph)), sauts = up * 0.5;
			o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
			o.position.set(x, y + 1.15 + sauts + Math.sin(t * 1.6 + q.g) * 0.04, z); o.updateMatrix(); tetes.current!.setMatrixAt(i, o.matrix); tetes.current!.setColorAt(i, q.peau);
			o.position.set(x, y - 0.2 + sauts, z); o.scale.set(1.4, 1.5, 0.9); o.updateMatrix(); corps.current!.setMatrixAt(i, o.matrix); corps.current!.setColorAt(i, q.hab);
			o.scale.set(0.45, 1.5, 0.45); o.position.set(x + (i % 2 ? 0.95 : -0.95), y + 0.5 + sauts + exalte * 0.9, z); o.rotation.set(0, 0, (i % 2 ? -1 : 1) * exalte * 0.35); o.updateMatrix(); bras.current!.setMatrixAt(i, o.matrix); bras.current!.setColorAt(i, q.hab);
			o.rotation.set(0, 0, 0); o.scale.set(0.16, 0.2, 0.08);
			for (const c of [-1, 1]) {o.position.set(x + c * 0.25, y + 1.2 + sauts, z + 0.5); o.updateMatrix(); yeux.current!.setMatrixAt(i * 2 + (c > 0 ? 1 : 0), o.matrix);}
		});
		for (const m of [tetes, corps, bras, yeux]) {m.current!.instanceMatrix.needsUpdate = true; if (m.current!.instanceColor) m.current!.instanceColor.needsUpdate = true;}
	});
	const gradins = matPierre("gradin", ["#8a8494", "#958e9c", "#77708a"], "#2a2634", [4, 1], 2);
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<instancedMesh ref={tetes} args={[undefined, undefined, n]} castShadow><boxGeometry args={[0.95, 0.95, 0.95]} /><meshStandardMaterial roughness={0.7} /></instancedMesh>
			<instancedMesh ref={corps} args={[undefined, undefined, n]} castShadow><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={0.8} /></instancedMesh>
			<instancedMesh ref={bras} args={[undefined, undefined, n]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={0.8} /></instancedMesh>
			<instancedMesh ref={yeux} args={[undefined, undefined, n * 2]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#120d18" /></instancedMesh>
			{Array.from({length: rangs}, (_, k) => <B key={k} p={[0, 0.5 + k * 0.9 + 0.2, -k * 2.4 - 0.2]} s={[cols * 2.3 + 3, 1.4 + k * 1.8, 2.4]} m={gradins} />)}
		</group>
	);
};
/** Chaise de bois ; `bascule` (degrés) la renverse en arrière autour des pieds arrière. */
export const Chaise: React.FC<{p: V3; ry?: number; bascule?: number; children?: React.ReactNode}> = ({p, ry = 0, bascule = 0, children}) => {
	const m = matBois("chaise", "#6a3a1c", [1, 1], 3);
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<group position={[0, 0, -0.8]} rotation={[rad(-bascule), 0, 0]}>
				<group position={[0, 0, 0.8]}>
					<B p={[0, 2.55, 0]} s={[1.9, 0.22, 1.9]} m={m} />
					<B p={[0, 4.4, -0.85]} s={[1.9, 3.2, 0.2]} m={m} />
					{[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z], i) => <B key={i} p={[x, 1.2, z]} s={[0.2, 2.5, 0.2]} m={m} />)}
					{children}
				</group>
			</group>
		</group>
	);
};
export {emi, nuance, degrade};

// ---------------------------------------------------------------- plafond, nuages, tours, navire (retours du 15/12/2026)
/** Plafond de la grande salle : planches éclairées, poutres, lueur des bougies. `lum` 0…1 = bougies allumées, `couleur` = teinte de la lueur. */
export const PlafondSalle: React.FC<{lum: number; couleur?: string}> = ({lum, couleur = "#ffb060"}) => {
	const m = useMemo(() => {const t = bois("plaf2", "#7a4a2c", [6, 8], 5); return new THREE.MeshStandardMaterial({map: t, emissiveMap: t, roughness: 0.9});}, []);
	m.emissive.set(lum > 0.05 ? couleur : "#2a3a9a"); m.emissiveIntensity = lum > 0.05 ? 0.35 + 0.55 * lum : 0.3;
	const poutre = mat4("#2a1a10", 0.9);
	return (
		<group>
			<mesh geometry={PLAN} material={m} position={[0, 26.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[46, 70, 1]} />
			{Array.from({length: 9}, (_, i) => <B key={i} p={[0, 25.9, -31 + i * 7.75]} s={[46, 1.1, 1.2]} m={poutre} ombre={false} />)}
			{[-12, 0, 12].map((x) => <B key={x} p={[x, 25.6, 0]} s={[1.2, 1.1, 70]} m={poutre} ombre={false} />)}
			{lum > 0.05 && [[-11, -22], [11, -22], [-11, 8], [11, 8], [0, -6]].map(([x, z], i) => <pointLight key={i} position={[x, 19.5, z]} color={couleur} intensity={46 * lum} distance={36} decay={1.6} />)}
		</group>
	);
};
/** Nuage low-poly : grappe de boules blanches à facettes. */
export const Nuage: React.FC<{p: V3; s?: number; couleur?: string}> = ({p, s = 1, couleur = "#ffffff"}) => (
	<group position={p} scale={s}>
		{[[0, 0, 0, 3.4], [3.6, -0.4, 0.6, 2.7], [-3.5, -0.5, 0.3, 2.6], [1.6, 1.6, -0.4, 2.5], [-1.6, 1.2, 0.2, 2.2], [5.8, -0.9, 0, 1.8]].map(([x, y, z, r], i) =>
			<mesh key={i} position={[x, y, z]} scale={[r, r * 0.8, r]} material={mat4(couleur, 1)}><icosahedronGeometry args={[1, 1]} /></mesh>)}
	</group>
);
/** Tour à toit pointu au loin. */
export const TourLoin: React.FC<{p: V3; h?: number; r?: number; toit?: string}> = ({p, h = 30, r = 4, toit = "#8a2a2a"}) => (
	<group position={p}>
		<mesh material={matPierre("tour", ["#9a94a8", "#a8a2b4", "#8a84a0"], "#4a4658", [2, 4], 6)} position={[0, h / 2, 0]}><cylinderGeometry args={[r, r * 1.15, h, 9]} /></mesh>
		<mesh material={mat4("#6a6478", 0.9)} position={[0, h + 0.4, 0]}><cylinderGeometry args={[r * 1.3, r * 1.15, 1.2, 9]} /></mesh>
		<mesh material={mat4(toit, 0.8)} position={[0, h + r * 1.7, 0]}><coneGeometry args={[r * 1.45, r * 3.2, 9]} /></mesh>
		<mesh material={lumi("#ffcf70", 1.4)} position={[0, h * 0.75, r * 0.98]}><planeGeometry args={[0.9, 1.6]} /></mesh>
	</group>
);
/** Voilier : coque effilée, pont, deux mâts, voiles rayées, drapeau. Proue vers +x. */
export const Navire: React.FC<{p: V3; ry?: number; t: number}> = ({p, ry = 0, t}) => {
	const coque = mat4("#6a3a1e", 0.85), or = mat4("#d9b46a", 0.6);
	const voile = useMemo(() => new THREE.MeshStandardMaterial({map: toile("voile2", 256, 256, (g) => {g.fillStyle = "#f0ece0"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2a5ac8"; for (let i = 0; i < 4; i++) g.fillRect(0, 22 + i * 64, 256, 22);}), side: THREE.DoubleSide, roughness: 0.9}), []);
	const b = Math.sin(t * 1.2) * 0.02;
	return (
		<group position={p} rotation={[0, ry, b]}>
			<B p={[0, 2, 0]} s={[30, 4, 9]} m={coque} /><B p={[0, 4.2, 0]} s={[31, 0.7, 9.6]} m={or} />
			<B p={[17, 3.3, 0]} s={[6, 2.6, 6]} m={coque} r={[0, 0, rad(-18)]} /><B p={[21, 4, 0]} s={[5, 1.6, 3.2]} m={coque} r={[0, 0, rad(-26)]} />
			<B p={[-14, 6, 0]} s={[7, 4, 9]} m={coque} /><B p={[-14, 8.3, 0]} s={[7.4, 0.6, 9.6]} m={or} />
			{[[-2, 26], [8, 22]].map(([x, hh], i) => <group key={i} position={[x, 4, 0]}>
				<mesh material={mat4("#3a2414", 0.9)} position={[0, hh / 2, 0]}><cylinderGeometry args={[0.4, 0.5, hh, 6]} /></mesh>
				<mesh material={mat4("#3a2414", 0.9)} position={[0, hh * 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.25, 0.25, 15, 6]} /></mesh>
				<mesh material={voile} position={[0.6, hh * 0.55, 0]} rotation={[0, Math.PI / 2, 0]} scale={[14, hh * 0.62, 1]}><planeGeometry args={[1, 1, 1, 1]} /></mesh>
			</group>)}
			<mesh material={mat4("#b3202a", 0.8)} position={[-2.0, 31, 0]}><planeGeometry args={[0.1, 0.1]} /></mesh>
		</group>
	);
};
