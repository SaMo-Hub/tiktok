// « Le minuteur » (v17/v20) : décors. Repères `MN` : chaque lieu est posé à son origine (0,0,0 = centre du sol), le personnage mesure 5
// (Lila 3,6), la caméra vient du +z. Un seul lieu est monté par plan. `ECL_MN` = préréglages d'Eclairage4 de chaque lieu.
// Lieux : JardinMN (maison crème à volets bleus, devant ou derrière, nuit étoilée), CuisineMN (+ escalier à barreaux), CouloirMN
// (couloir ET chambre d'Hugo de part et d'autre de la porte à targette), ChambreLilaMN, SalonMN, RueMN, ForaineMN (grand huit),
// RestaurantMN, CabinetMN, HopitalMN, ToitMN (lever du soleil), OrageMN (route et jardins sous l'orage).
import React, {useMemo} from "react";
import * as THREE from "three";
import type {Eclairage4Props} from "./Eclairage4";
import {CielEtoile, Point, Halo} from "./Archi4";
import {alea} from "./Tex4";
import {Bx, Cy, Sp, V3, emi, memoG, memoM, peint, std} from "./BriquesMinuteur";
import {Cabane, ChaiseBois, Couverture, LitHopital, Moniteur, Oreiller, Perfusion, PhotoGrandPere, Poele, Targette} from "./ObjetsMinuteur";
import {Arbre} from "../../../../bibliotheque/three/decors/Arbre";
import {Banc} from "../../../../bibliotheque/three/objets/Ecole";
import {PluieCamera, RideauxPluie} from "../../../../bibliotheque/three/effets/Pluie";
import {Citadine} from "../../../../bibliotheque/three/objets/ObjetsPluie";
import {GrandeRoue, StandForain} from "../../../../bibliotheque/three/decors/Foraine";
import {NuagesVolume} from "../../../../bibliotheque/three/decors/NuagesVolume";
import {GuirlandeLumineuse} from "../../../../bibliotheque/three/objets/ObjetsSoiree";

const rad = THREE.MathUtils.degToRad;
export const MN = {
	jardin: {hugo: [0, 0, 2] as V3, balancoire: [-12, 0, -3] as V3, porte: [3, 0, -11.4] as V3},
	cuisine: {poele: [-4.2, 3.55, -8.2] as V3, table: [3, 0, -1] as V3, maman: [-2, 0, -3] as V3, escalier: [8.6, 0, -2] as V3},
	couloir: {porte: [0, 0, 0] as V3, dehors: [0, 0, 1.4] as V3, dedans: [0, 0, -1.1] as V3},
	chambreLila: {lit: [-4, 0, -3] as V3, oreiller: [-4, 2.2, -6.1] as V3, lampe: [-8, 3.2, -6.4] as V3, fenetre: [9.4, 5, -1] as V3},
	salon: {cabane: [-4.5, 0, -4] as V3, buffet: [6.5, 0, -8] as V3, photo: [6.5, 3.3, -8] as V3, canape: [5.5, 0, 1] as V3},
	rue: {trottoir: [0, 0, 4] as V3},
	foraine: {wagon: [0, 7, -8] as V3, pied: [0, 0, 4] as V3},
	restaurant: {table: [0, 0, -2] as V3, garcon: [-2.9, 0, -2] as V3, fille: [2.9, 0, -2] as V3},
	cabinet: {bureau: [0, 0, -3] as V3, medecin: [0, 0, -6] as V3, maman: [-2.6, 0, 0.5] as V3, lila: [2.6, 0, 0.5] as V3},
	hopital: {lit: [-2, 0, -4] as V3, porte: [8, 0, -10] as V3, fenetre: [2, 5.6, -10] as V3, moniteur: [1.6, 0, -7.4] as V3},
	toit: {mur: [-7, 0, -2] as V3, rebord: [0, 0, -10] as V3, porte: [-9.4, 0, -2] as V3},
	orage: {route: [0, 0, 0] as V3, haie: [0, 0, -14] as V3},
};

// ---------------------------------------------------------------- lumières
type P = Partial<Eclairage4Props>;
const face = (c: string, i: number) => ({c, i, az: -12, el: 14});
export const ECL_MN: Record<string, P> = {
	jardin: {amb: "jour", ciel: "#8cc4f6", brume: ["#dcecfa", 90, 600], hemi: ["#c8e0ff", "#b8c89a", 1.35], soleil: {c: "#fff3de", i: 2.7, dir: [-20, 34, 30]}, cle: face("#fff6ea", 1.3), etal: {expo: 1.14, sat: 0.2}},
	jardinNuit: {amb: "nuit", ciel: [[0, "#050a30"], [0.6, "#16286e"], [1, "#2a4490"]] as never, brume: ["#14205a", 80, 500], hemi: ["#7a8ae0", "#24345a", 1.0], soleil: {c: "#b8c8ff", i: 1.4, dir: [-20, 30, 22]}, etal: {expo: 1.15}},
	interieur: {amb: "salle", ciel: "#cfe4f8", hemi: ["#f4f0ff", "#8a7a6a", 1.25], soleil: {c: "#fff2e0", i: 1.6, dir: [14, 22, 20]}, cle: face("#fff4ea", 1.6), contre: {c: "#ffe8c8", i: 1.4, az: 150, el: 35}, etal: {expo: 1.1, sat: 0.22, balance: "#f0f2ff"}},
	cuisineNuit: {amb: "nuit", hemi: ["#5a6ac0", "#201a3a", 0.75], soleil: {c: "#8a9aff", i: 0.6, dir: [-20, 24, 16]}, cle: {c: "#ffd0a0", i: 1.8, az: -40, el: 30}, contre: {c: "#8ab0ff", i: 2.2, az: 150, el: 30}, etal: {expo: 1.12}},
	chambreSoir: {amb: "nuit", hemi: ["#8a84d0", "#2a2450", 0.95], soleil: {c: "#a8b4ff", i: 0.8, dir: [18, 22, 14]}, cle: {c: "#ffd6b0", i: 2.2, az: -35, el: 24}, contre: {c: "#8ab0ff", i: 1.8, az: 150, el: 30}, etal: {expo: 1.12, sat: 0.24}},
	foraine: {amb: "jour", ciel: "#7ec0f8", brume: ["#d8ecfc", 100, 700], hemi: ["#c8e0ff", "#d0b898", 1.3], soleil: {c: "#fff0d8", i: 2.8, dir: [-30, 34, 26]}, cle: face("#fff6ea", 1.2), etal: {expo: 1.14, sat: 0.24}},
	restaurant: {amb: "salle", ciel: "#1a1430", hemi: ["#e8c8c0", "#4a2a2a", 0.95], soleil: {c: "#ffd0a0", i: 0.9, dir: [-12, 24, 22]}, cle: {c: "#ffe0c0", i: 2.2, az: -35, el: 25}, contre: {c: "#c090ff", i: 1.8, az: 155, el: 35}, etal: {expo: 1.16, sat: 0.3}},
	cabinet: {amb: "salle", ciel: "#dce8f4", hemi: ["#eef4ff", "#8a8a8a", 1.15], soleil: {c: "#f4f4ff", i: 1.4, dir: [14, 24, 20]}, cle: face("#f4f6ff", 1.5), contre: {c: "#e8f0ff", i: 1.0, az: 150, el: 35}, etal: {expo: 1.05, sat: 0.1, balance: "#e4ecff"}},
	hopitalNuit: {amb: "nuit", hemi: ["#8a94e0", "#2a2e54", 1.0], soleil: {c: "#a8b4ff", i: 0.9, dir: [6, 26, 18]}, cle: {c: "#e8ecff", i: 2.4, az: -28, el: 30}, contre: {c: "#8ab0ff", i: 2.0, az: 150, el: 30}, etal: {expo: 1.1, sat: 0.2}},
	hopitalAube: {amb: "crepuscule", hemi: ["#c8d0f4", "#8a6a60", 1.1], soleil: {c: "#ffc088", i: 1.8, dir: [4, 14, -26]}, cle: {c: "#ffe0d0", i: 1.8, az: -30, el: 25}, etal: {expo: 1.08, sat: 0.2}},
	toit: {amb: "crepuscule", ciel: [[0, "#4a5ab0"], [0.45, "#c87aa0"], [0.68, "#ff9a62"], [1, "#ffd08a"]] as never, brume: ["#f4a884", 120, 900], hemi: ["#c4b0e8", "#a86a50", 1.2], soleil: {c: "#ffac60", i: 2.6, dir: [30, 14, -16]}, cle: {c: "#ffd0a8", i: 1.5, az: -35, el: 22}, contre: {c: "#ff9c50", i: 2.4, az: 140, el: 25}, etal: {expo: 1.08, sat: 0.2}},
	orage: {amb: "nuit", ciel: [[0, "#06081a"], [0.6, "#1c1c46"], [1, "#35306a"]] as never, brume: ["#1c1e44", 40, 260], hemi: ["#7a80c8", "#1a1e38", 1.0], soleil: {c: "#a8a0ff", i: 1.1, dir: [-16, 26, 20]}, cle: {c: "#d8d4ff", i: 2.6, az: -30, el: 30}, contre: {c: "#b090ff", i: 3.0, az: 150, el: 30}, etal: {expo: 1.14, sat: 0.2}},
};

// ---------------------------------------------------------------- matières
const bois = (cle: string, c: string, c2: string, rep: [number, number] = [1, 1]) => peint(`bois-${cle}`, 512, 512, (g, r) => {
	g.fillStyle = c; g.fillRect(0, 0, 512, 512);
	for (let x = 0; x < 512; x += 64) {g.fillStyle = c2; g.fillRect(x, 0, 3, 512); for (let i = 0; i < 9; i++) {g.fillStyle = `rgba(80,40,10,${0.05 + r() * 0.09})`; g.fillRect(x + 6 + r() * 50, r() * 512, 2 + r() * 3, 60 + r() * 140);} g.fillStyle = c2; g.fillRect(x, r() * 512, 64, 3);}
}, rep);
const papier = (cle: string, fond: string, motif: string, forme: "point" | "raie" | "etoile", rep: [number, number] = [3, 2]) => peint(`papier-${cle}`, 256, 256, (g) => {
	g.fillStyle = fond; g.fillRect(0, 0, 256, 256); g.fillStyle = motif;
	if (forme === "raie") for (let x = 0; x < 256; x += 42) g.fillRect(x, 0, 16, 256);
	else for (let y = 20, j = 0; y < 256; y += 64, j++) for (let x = (j % 2 ? 52 : 20); x < 256; x += 64) {
		if (forme === "point") {g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();} else {g.beginPath(); for (let i = 0; i < 10; i++) {const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 5 : 12; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);} g.fill();}
	}
}, rep);
const herbeM = (nuit = false) => peint(`herbe${nuit ? "n" : ""}`, 512, 512, (g, r) => {
	g.fillStyle = nuit ? "#2c5a62" : "#63a844"; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 3200; i++) {g.strokeStyle = nuit ? ["#3a707a", "#234a58", "#4a828a"][i % 3] : ["#74bc50", "#559a3a", "#86c85a"][i % 3]; g.lineWidth = 3; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y - 8 - r() * 8); g.stroke();}
}, [14, 14], {roughness: 0.95});
export const COUETTE = () => peint("couette-etoiles", 512, 512, (g, r) => {
	g.fillStyle = "#3a4a9a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#ffd84a";
	for (let i = 0; i < 26; i++) {const x = r() * 512, y = r() * 512, R = 12 + r() * 14; g.beginPath(); for (let k = 0; k < 10; k++) {const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);} g.fill();}
}, [1, 2], {roughness: 0.95});

// ---------------------------------------------------------------- briques de décor
/** Plafond vu d'en dessous seulement (une caméra haute passe au travers), moulures, plafonnier ; ne porte pas d'ombre. */
const Plafond: React.FC<{w: number; d: number; h?: number; z?: number; c?: string; lueur?: number; lampe?: boolean}> = ({w, d, h = 11, z = 0, c = "#e8e0d4", lueur = 0.3, lampe = true}) => (<group position={[0, h, z]}>
	<mesh geometry={memoG(`mn-plafond${w},${d}`, () => new THREE.PlaneGeometry(w, d))} material={memoM(`mn-plafond${c}${lueur}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.95, emissive: c, emissiveIntensity: lueur}))} rotation={[Math.PI / 2, 0, 0]} />
	{[[0, -d / 2 + 0.25, w, 0.5], [0, d / 2 - 0.25, w, 0.5], [-w / 2 + 0.25, 0, 0.5, d], [w / 2 - 0.25, 0, 0.5, d]].map(([x, zz, a, b], i) => <Bx key={i} p={[x, -0.25, zz]} s={[a, 0.5, b]} c="#f6f2ea" r={0.05} ombre={false} />)}
	{lampe && <><Cy p={[0, -0.15, 0]} r={1.1} r2={1.3} h={0.3} c="#d8d0c0" ombre={false} /><Sp p={[0, -0.4, 0]} r={0.8} s={[1, 0.45, 1]} m={emi("#fff0d0", 0.9)} ombre={false} /></>}
</group>);
/** Haie taillée : boules serrées le long de x. */
const Haie: React.FC<{p: V3; long: number; ry?: number; h?: number; nuit?: boolean}> = ({p, long, ry = 0, h = 1, nuit}) => (<group position={p} rotation={[0, ry, 0]}>
	{Array.from({length: Math.ceil(long / 1.3)}, (_, i) => <Sp key={i} p={[-long / 2 + i * 1.3, h + (i % 3) * 0.12, (i % 2) * 0.25]} r={1.15} s={[1, h, 0.85]} c={(nuit ? ["#1f4a52", "#28586a", "#1a3e4a"] : ["#3c8238", "#4a9642", "#2f7030"])[i % 3]} />)}
</group>);
/** Massif : arbustes ronds et fleurs. */
const Massif: React.FC<{p: V3; graine?: number; nuit?: boolean}> = ({p, graine = 1, nuit}) => {
	const r = alea(graine * 53 + 9);
	return (<group position={p}>{Array.from({length: 9}, (_, i) => <Sp key={i} p={[(r() - 0.5) * 3.6, 0.5 + r() * 0.5, (r() - 0.5) * 1.8]} r={0.6 + r() * 0.35} c={(nuit ? ["#244c5a", "#2e5c68", "#1c3c4a"] : ["#3e8a3a", "#5aac48", "#2f7434"])[i % 3]} />)}
		{Array.from({length: 22}, (_, i) => <Sp key={`f${i}`} p={[(r() - 0.5) * 4, 0.9 + r() * 0.75, (r() - 0.3) * 2.2]} r={0.16} c={["#f26a8a", "#ffd84a", "#ffffff", "#a878e8", "#ff8a3a"][(i + graine) % 5]} ombre={false} />)}</group>);
};
/** Touffes d'herbe (instances) sur w × d. */
const TOUFFES = new Map<string, THREE.InstancedMesh>();   // une seule fois par réglage (rien à libérer quand le plan change)
const Touffes: React.FC<{w: number; d: number; z?: number; n?: number; nuit?: boolean}> = ({w, d, z = 0, n = 1400, nuit}) => {
	const cle = `${w},${d},${z},${n},${nuit}`;
	if (!TOUFFES.has(cle)) {
		const r = alea(77), g = new THREE.ConeGeometry(0.035, 0.2, 4), m = new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 0.95});
		const I = new THREE.InstancedMesh(g, m, n * 3), o = new THREE.Object3D(), cols = (nuit ? ["#3a707a", "#2a5866", "#4a828a"] : ["#6cb446", "#559a3a", "#8acc5c"]).map((c) => new THREE.Color(c));
		for (let i = 0; i < n; i++) {const x = (r() - 0.5) * w, zz = (r() - 0.5) * d + z, k = 0.6 + r() * 0.8; for (let j = 0; j < 3; j++) {o.position.set(x + (j - 1) * 0.06, 0.08 * k, zz + (j % 2) * 0.08); o.rotation.set((r() - 0.5) * 0.4, 0, (j - 1) * 0.35); o.scale.setScalar(k); o.updateMatrix(); I.setMatrixAt(i * 3 + j, o.matrix); I.setColorAt(i * 3 + j, cols[(i + j) % 3]);}}
		I.receiveShadow = true; TOUFFES.set(cle, I);
	}
	const im = TOUFFES.get(cle)!;
	return <primitive object={im} />;
};
/** Pièce fermée w × d × h (centrée, sol y 0), papier peint, parquet, plinthes ; pas de plafond. `sans` = murs à retirer. */
const Piece: React.FC<{w: number; d: number; h?: number; mur: THREE.Material; sol?: THREE.Material; plinthe?: string; sans?: ("x-" | "x+" | "z-" | "z+")[]; plafond?: string; lueur?: number}> = ({w, d, h = 11, mur, sol, plinthe = "#f4f0e8", sans = [], plafond = "#e8e0d4", lueur = 0.3}) => {
	const murs: [string, V3, V3][] = [["z-", [0, h / 2, -d / 2 - 0.2], [w + 0.8, h, 0.4]], ["z+", [0, h / 2, d / 2 + 0.2], [w + 0.8, h, 0.4]], ["x-", [-w / 2 - 0.2, h / 2, 0], [0.4, h, d]], ["x+", [w / 2 + 0.2, h / 2, 0], [0.4, h, d]]];
	return (<group>
		<Bx p={[0, -0.2, 0]} s={[w, 0.4, d]} m={sol ?? bois("parquet", "#c8955a", "#9a6c38", [w / 8, d / 8])} r={0.01} ombre={false} />
		<Plafond w={w} d={d} h={h} c={plafond} lueur={lueur} />
		{murs.filter(([k]) => !sans.includes(k as never)).map(([k, p, s]) => <group key={k}>
			<Bx p={p} s={s} m={mur} r={0.01} ombre={false} />
			<Bx p={[p[0] * 0.985, 0.3, p[2] * 0.985]} s={[s[0] === 0.4 ? 0.15 : w, 0.6, s[2] === 0.4 ? 0.15 : d]} c={plinthe} r={0.02} ombre={false} />
		</group>)}
	</group>);
};
/** Fenêtre (cadre blanc, ciel peint derrière la vitre, rideaux) ; face +z. */
const Fenetre: React.FC<{p: V3; ry?: number; w?: number; h?: number; ciel?: string; rideau?: string; ouvert?: number}> = ({p, ry = 0, w = 4.6, h = 4.6, ciel = "#bfe0ff", rideau, ouvert = 1}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<mesh geometry={memoG(`mn-vitre${w},${h}`, () => new THREE.PlaneGeometry(w, h))} material={emi(ciel, 1.05)} position={[0, 0, 0.02]} />
		{[[0, h / 2, w + 0.4, 0.28], [0, -h / 2, w + 0.8, 0.34], [-w / 2, 0, 0.28, h], [w / 2, 0, 0.28, h], [0, 0, 0.14, h], [0, 0, w, 0.14]].map(([x, y, a, b], i) => <Bx key={i} p={[x, y, 0.14]} s={[a, b, 0.24]} c="#fbfaf4" />)}
		{rideau && [-1, 1].map((s) => {const l = (w / 2 + 0.5) * (1 - 0.66 * ouvert); return <group key={s} position={[s * (w / 2 + 0.55 - l / 2), 0.1, 0.45]}>
			{Array.from({length: 5}, (_, i) => <Cy key={i} p={[-l / 2 + (i + 0.5) * l / 5, 0, 0]} r={l / 9} h={h + 0.9} c={rideau} n={10} />)}</group>;})}
		{rideau && <Cy p={[0, h / 2 + 0.65, 0.45]} r={0.09} h={w + 1.8} c="#8a6a3a" rot={[0, 0, Math.PI / 2]} />}
	</group>);
/** Porte en bois à panneaux, poignée ; origine au milieu du bas. */
const Porte: React.FC<{p: V3; ry?: number; c?: string; targetteZ?: number; ferme?: number; ouverte?: number; w?: number}> = ({p, ry = 0, c = "#a86a3c", ouverte = 0, w = 3.6}) => (
	<group position={p} rotation={[0, ry, 0]}>
		{[-w / 2 - 0.15, w / 2 + 0.15].map((x) => <Bx key={x} p={[x, 3.4, 0]} s={[0.3, 6.8, 0.7]} c="#f4f0e8" />)}<Bx p={[0, 6.95, 0]} s={[w + 0.6, 0.3, 0.7]} c="#f4f0e8" />
		<group position={[-w / 2, 0, 0]} rotation={[0, -ouverte * rad(100), 0]}><group position={[w / 2, 0, 0]}>
			<Bx p={[0, 3.35, 0]} s={[w - 0.06, 6.7, 0.3]} c={c} rug={0.55} />
			{[-1, 1].flatMap((s) => [[1.7, 2.2], [4.9, 2.6]].map(([y, h]) => <React.Fragment key={`${s}${y}`}><Bx p={[0, y, s * 0.16]} s={[w - 1, h, 0.06]} c="#8a5230" /><Bx p={[0, y, s * 0.19]} s={[w - 1.4, h - 0.4, 0.04]} c={c} /></React.Fragment>))}
			{[-1, 1].map((s) => <Sp key={s} p={[w / 2 - 0.4, 3.1, s * 0.3]} r={0.17} m={std("#e0b84a", 0.3, 0.8)} />)}
		</group></group>
	</group>);
/** Lit d'enfant : tête vers −z, dessus du matelas y 1,8. */
export const LitMN: React.FC<{p: V3; ry?: number; couvre?: THREE.Material; bois?: string; trempe?: boolean; sansCouverture?: boolean; cle: string}> = ({p, ry = 0, couvre, bois: b = "#f2ead8", trempe, sansCouverture, cle}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<Bx p={[0, 0.8, 0]} s={[4.2, 0.8, 7.2]} c={b} /><Bx p={[0, 1.45, 0]} s={[3.9, 0.7, 6.9]} c="#fbfaf6" r={0.25} />
		<Bx p={[0, 2.0, -3.75]} s={[4.4, 3.4, 0.35]} c={b} r={0.3} /><Bx p={[0, 1.3, 3.75]} s={[4.4, 2.0, 0.3]} c={b} r={0.2} />
		<Oreiller p={[0, 2.1, -2.75]} w={3.1} d={1.8} trempe={trempe} />
		{!sansCouverture && <Couverture cle={cle} p={[0, 2.05, 1.05]} w={4.15} l={5.0} h={0.45} m={couvre} />}
	</group>);
export const Peluche: React.FC<{p: V3; ry?: number; s?: number; c?: string}> = ({p, ry = 0, s = 1, c = "#c8925a"}) => (<group position={p} rotation={[0, ry, 0]} scale={s}>
	<Sp p={[0, 0.5, 0]} r={0.5} c={c} s={[1, 1.1, 0.9]} /><Sp p={[0, 1.25, 0]} r={0.45} c={c} />{[-1, 1].map((k) => <React.Fragment key={k}><Sp p={[k * 0.33, 1.62, 0]} r={0.17} c={c} /><Sp p={[k * 0.5, 0.62, 0.15]} r={0.2} c={c} /><Sp p={[k * 0.3, 0.14, 0.38]} r={0.23} c={c} /><Sp p={[k * 0.17, 1.33, 0.4]} r={0.06} c="#1a1210" /></React.Fragment>)}
	<Sp p={[0, 1.13, 0.36]} r={0.19} c="#f0dcc0" /><Sp p={[0, 1.18, 0.53]} r={0.06} c="#3a2018" />
</group>);
const Plante: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
	<Cy p={[0, 0.5, 0]} r={0.4} r2={0.62} h={1} c="#c8703a" />{Array.from({length: 11}, (_, i) => {const a = i * 2.4, k = 0.2 + (i % 4) * 0.13; return <Sp key={i} p={[Math.cos(a) * k * 1.6, 1.4 + (i % 5) * 0.26, Math.sin(a) * k * 1.6]} r={0.42} c={["#3e8a3a", "#56a84a", "#2f7434"][i % 3]} s={[1, 1.25, 1]} />;})}
</group>);
const Fleurs: React.FC<{p: V3; w?: number; n?: number; graine?: number}> = ({p, w = 6, n = 34, graine = 3}) => {
	const r = alea(graine * 31 + 5);
	return (<group position={p}><Bx p={[0, 0.15, 0]} s={[w, 0.3, 1.6]} c="#6a4428" />
		{Array.from({length: n}, (_, i) => {const x = (r() - 0.5) * (w - 0.3), z = (r() - 0.5) * 1.3, h = 0.4 + r() * 0.6; return <group key={i} position={[x, 0.3, z]}><Cy p={[0, h / 2, 0]} r={0.035} h={h} c="#4a8a34" ombre={false} /><Sp p={[0, h, 0]} r={0.17} c={["#f26a8a", "#ffd84a", "#ffffff", "#a878e8", "#ff8a3a"][i % 5]} s={[1, 0.6, 1]} /><Sp p={[0, h + 0.09, 0]} r={0.06} c="#f2b21c" ombre={false} /></group>;})}
	</group>);
};
const Barriere: React.FC<{p: V3; long: number; ry?: number; h?: number}> = ({p, long, ry = 0, h = 2.2}) => (<group position={p} rotation={[0, ry, 0]}>
	{Array.from({length: Math.floor(long / 0.9)}, (_, i) => <Bx key={i} p={[-long / 2 + i * 0.9 + 0.45, h / 2, 0]} s={[0.42, h, 0.14]} c="#fbfaf6" r={0.12} />)}
	{[0.55, h - 0.6].map((y) => <Bx key={y} p={[0, y, -0.08]} s={[long, 0.22, 0.08]} c="#ecebe4" />)}
</group>);
/** Façade de maison : crème, volets bleus, toit, porte ; face +z, origine au sol. */
export const MaisonMN: React.FC<{p: V3; ry?: number; s?: number; mur?: string; volet?: string; toit?: string; lum?: number}> = ({p, ry = 0, s = 1, mur = "#f6e8c4", volet = "#3f78c4", toit = "#b8553c", lum = 0}) => {
	const v = lum ? emi("#ffd890", lum) : std("#8fc4ee", 0.15, 0.3);
	const toitG = memoG("mn-toit", () => {const sh = new THREE.Shape(); sh.moveTo(-10, 0); sh.lineTo(0, 6); sh.lineTo(10, 0); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, {depth: 9.6, bevelEnabled: false}); g.translate(0, 0, -4.8); return g;});
	return (<group position={p} rotation={[0, ry, 0]} scale={s}>
		<Bx p={[0, 5.5, -4.5]} s={[18, 11, 9]} c={mur} rug={0.9} />
		<mesh geometry={toitG} material={std(toit, 0.85)} position={[0, 11, -4.5]} castShadow receiveShadow />
		<Bx p={[0, 11.05, 0.1]} s={[18.6, 0.35, 0.5]} c="#fbfaf4" />
		{([[-5.6, 3.3], [-5.6, 8.2], [0, 8.2], [5.6, 8.2]] as [number, number][]).map(([x, y], i) => <group key={i} position={[x, y, 0.06]}>
			<Bx p={[0, 0, 0]} s={[2.9, 3, 0.2]} c="#fbfaf4" /><Bx p={[0, 0, 0.12]} s={[2.5, 2.6, 0.04]} m={v} ombre={false} /><Bx p={[0, 0, 0.17]} s={[0.12, 2.6, 0.04]} c="#fbfaf4" /><Bx p={[0, 0, 0.17]} s={[2.5, 0.12, 0.04]} c="#fbfaf4" />
			{[-1, 1].map((k) => <group key={k} position={[k * 2.05, 0, 0.12]}><Bx p={[0, 0, 0]} s={[1.05, 2.9, 0.16]} c={volet} />{[-1, -0.5, 0, 0.5, 1].map((d) => <Bx key={d} p={[0, d, 0.1]} s={[0.85, 0.14, 0.05]} c="#5a92d8" />)}</group>)}
			<Bx p={[0, -1.72, 0.35]} s={[2.9, 0.4, 0.7]} c="#8a5a3a" />{[-1, -0.5, 0, 0.5, 1].map((d, j) => <Sp key={d} p={[d * 1.15, -1.4, 0.45]} r={0.27} c={["#f26a8a", "#ff5a4a", "#ffd84a"][j % 3]} />)}
		</group>)}
		<Porte p={[3, 0, 0.06]} c={volet} w={3} />
		<Bx p={[3, 7.3, 0.9]} s={[4.4, 0.25, 1.9]} c={toit} /><Bx p={[3, 0.15, 1.1]} s={[4.6, 0.3, 2.2]} c="#c8c0b4" />
		<Bx p={[6.8, 14.4, -4.5]} s={[1.5, 3.4, 1.5]} c="#a86a52" />
	</group>);
};
const Balancoire: React.FC<{p: V3; t: number}> = ({p, t}) => (<group position={p}>
	{[-3, 3].flatMap((x) => [-1, 1].map((k) => <Cy key={`${x}${k}`} p={[x, 3.4, k * 1.1]} r={0.2} h={7.1} c="#a86a3a" rot={[k * -0.16, 0, 0]} />))}<Cy p={[0, 6.8, 0]} r={0.2} h={6.6} c="#a86a3a" rot={[0, 0, Math.PI / 2]} />
	<group position={[0, 6.7, 0]} rotation={[Math.sin(t * 1.4) * 0.12, 0, 0]}>{[-0.9, 0.9].map((x) => <Cy key={x} p={[x, -2.6, 0]} r={0.05} h={5.2} c="#d8c8a0" />)}<Bx p={[0, -5.25, 0]} s={[2.2, 0.2, 0.9]} c="#d8483c" /></group>
</group>);

// ================================================================ le jardin
/** `derriere` : sans rue, maison en fond ; `nuit` : mille étoiles, herbe bleutée, fenêtres allumées. */
export const JardinMN: React.FC<{t: number; nuit?: boolean; derriere?: boolean}> = ({t, nuit, derriere}) => (<group>
	<Bx p={[0, -0.5, -10]} s={[120, 1, 90]} m={herbeM(nuit)} r={0.01} ombre={false} />
	<Touffes w={60} d={42} z={2} n={2600} nuit={nuit} />
	{Array.from({length: 26}, (_, i) => {const r = alea(i * 41 + 11); return <Cy key={i} p={[(r() - 0.5) * 70, 0.01 + i * 0.0006, -18 + r() * 40]} r={1.4 + r() * 2.6} h={0.015} c={nuit ? ["#2a5660", "#305e68"][i % 2] : ["#60a242", "#69ae49"][i % 2]} ombre={false} />;})}
	{([[-27, -30, 0.3, "#f2c8b0", "#3a8a6a", "#6a5a8a"], [28, -32, -0.3, "#cfe4d8", "#b8483c", "#8a5a48"], [0, -48, 0, "#d8d0ec", "#3a7a8a", "#a8483c"]] as [number, number, number, string, string, string][]).map(([x, z, a, m, v, to]) => <MaisonMN key={x} p={[x, 0, z]} ry={a} s={0.9} mur={m} volet={v} toit={to} lum={nuit ? 0.6 : 0} />)}
	<Haie p={[-23, 0, -19]} long={26} h={1.5} nuit={nuit} /><Haie p={[23, 0, -19]} long={26} h={1.5} nuit={nuit} />
	{[-34, -16, 16, 36].map((x, i) => <Arbre key={x} p={[x, 0, -40 - (i % 2) * 6]} s={1.2} graine={i + 21} t={t} />)}
	<Massif p={[-9.6, 0, -8.6]} graine={3} nuit={nuit} /><Massif p={[9, 0, -8.4]} graine={4} nuit={nuit} /><Massif p={[-18, 0, 4]} graine={5} nuit={nuit} /><Massif p={[18, 0, 6]} graine={6} nuit={nuit} />
	<MaisonMN p={[0, 0, -12]} lum={nuit ? 0.95 : 0} />
	{!derriere && <><Bx p={[3, 0.03, 0]} s={[3.4, 0.08, 22]} c="#d8ccb4" ombre={false} />{[-17, -7.6, 13.5].map((x, i) => <Barriere key={x} p={[i === 2 ? 15 : x, 0, 11]} long={i === 0 ? 10 : i === 1 ? 9 : 19} />)}</>}
	{derriere && <><Barriere p={[-22, 0, -4]} long={26} ry={Math.PI / 2} h={3} /><Barriere p={[22, 0, -4]} long={26} ry={-Math.PI / 2} h={3} /></>}
	<Fleurs p={[-6, 0, -10.6]} w={9} graine={2} /><Fleurs p={[10.5, 0, -10.6]} w={5} graine={8} /><Fleurs p={[14, 0, 2]} w={7} graine={5} />
	<Balancoire p={[-13.5, 0, -3]} t={t} />
	<Arbre p={[15, 0, -7]} s={0.9} graine={4} t={t} feuillage="feuilles" /><Arbre p={[-24, 0, -20]} s={1.1} graine={9} t={t} /><Arbre p={[26, 0, -24]} s={1.3} graine={12} t={t} />
	{Array.from({length: 40}, (_, i) => {const r = alea(i * 17 + 3); return <Sp key={i} p={[(r() - 0.5) * 36, 0.1, -8 + r() * 18]} r={0.12} c={["#ffffff", "#ffd84a", "#f8a0c0"][i % 3]} s={[1, 0.6, 1]} ombre={false} />;})}
	{nuit && <CielEtoile centre={[0, 0, -10]} r={260} n={600} seed={11} t={t} />}
</group>);

// ================================================================ la cuisine et l'escalier
export const CuisineMN: React.FC<{t: number; nuit?: boolean; saut?: number; lampe?: number}> = ({t, nuit, saut = 0, lampe = 130}) => {
	const meuble = "#6fb3a8";
	return (<group>
		<Piece w={24} d={20} lueur={nuit ? 0.1 : 0.3} mur={papier("cuisine", "#f4ead2", "#e0cda6", "point", [5, 3])} sol={peint("damier-cuisine", 256, 256, (g) => {g.fillStyle = "#f0e6d2"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#c98a68"; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);}, [6, 5])} />
		{/* plan de travail le long du mur −z, cuisinière avec la poêle */}
		<Bx p={[-4, 1.6, -8.8]} s={[14, 3.2, 2.2]} c={meuble} /><Bx p={[-4, 3.32, -8.7]} s={[14.3, 0.28, 2.5]} c="#e8e0d0" />
		{[-9.4, -6.7, -1.3, 1.4].map((x) => <React.Fragment key={x}><Bx p={[x, 1.6, -7.66]} s={[2.4, 2.6, 0.1]} c="#86c6bb" /><Bx p={[x, 2.6, -7.56]} s={[1, 0.14, 0.1]} c="#d8d8e0" /></React.Fragment>)}
		<Bx p={[-4.2, 3.48, -8.5]} s={[2.8, 0.08, 2.2]} c="#1a1b20" /><Poele p={[-4.2, 3.52, -8.5]} saut={saut} />
		<Bx p={[-4, 9.2, -9.3]} s={[5, 2.2, 1.2]} c={meuble} /><Fenetre p={[-9, 6.6, -9.95]} w={3.6} h={3.4} ciel={nuit ? "#1c2a6a" : "#bfe0ff"} rideau="#e86a5a" />
		<Fenetre p={[2.2, 6.6, -9.95]} w={4} h={3.4} ciel={nuit ? "#1c2a6a" : "#bfe0ff"} rideau="#e86a5a" />
		{[-8, -6.6, -0.6].map((x, i) => <Cy key={x} p={[x, 4.0, -9.2]} r={0.45 - i * 0.05} h={1.1} c={["#e8b84a", "#d8584a", "#f4f0e8"][i]} />)}
		{/* table et chaises */}
		<Cy p={[3, 2.5, -1]} r={2.3} h={0.22} m={bois("table", "#d8a064", "#b47c42")} n={40} /><Cy p={[3, 1.25, -1]} r={0.3} h={2.5} c="#8a5a30" /><Cy p={[3, 0.1, -1]} r={1.2} h={0.2} c="#8a5a30" />
		<ChaiseBois p={[3, 0, -3.9]} /><ChaiseBois p={[-0.1, 0, -1]} ry={Math.PI / 2} />
		{/* lampe suspendue */}
		<Cy p={[1, 10, -3]} r={0.04} h={2.6} c="#333333" /><Cy p={[1, 8.5, -3]} r={1.3} r2={0.3} h={0.9} c="#d8483c" /><Sp p={[1, 8.1, -3]} r={0.34} m={emi("#ffe2a8", nuit ? 2.4 : 1.1)} />
		{nuit && <Point p={[1, 7.6, -3]} c="#ffb060" i={lampe} portee={22} />}
		{/* escalier : monte vers −z le long du mur +x, barreaux côté pièce */}
		{Array.from({length: 11}, (_, i) => <Bx key={i} p={[9.8, 0.3 + i * 0.3, 6 - i * 1.25]} s={[4, 0.6 + i * 0.6, 1.28]} m={bois("marche", "#b4804a", "#8a5c30")} />)}
		{Array.from({length: 16}, (_, i) => {const z = 6.3 - i * 0.86, base = 0.6 + (6 - z) / 1.25 * 0.6; return <Bx key={`b${i}`} p={[7.9, base + 1.55, z]} s={[0.2, 3.1, 0.2]} c="#f4f0e8" />;})}
		<Bx p={[7.9, 3.7 + 3.25, -0.15]} s={[0.4, 0.3, 14.6]} c="#8a5a30" rot={[Math.atan(0.48), 0, 0]} />
		<Plante p={[-10.4, 0, -4]} s={1.1} />
		<Bx p={[-11.9, 7, -2]} s={[0.1, 2.4, 3]} c="#8a5a30" /><Bx p={[-11.82, 7, -2]} s={[0.04, 2, 2.6]} c="#9ad0f0" />
		{t < -1 && null}
	</group>);
};

// ================================================================ le couloir et la chambre d'Hugo (de part et d'autre de la porte, z = 0)
export const CouloirMN: React.FC<{t: number; nuit?: boolean; targette?: number; ouverte?: number}> = ({t, nuit = true, targette = 1, ouverte = 0}) => {
	const murC = papier("couloir", "#c8d8e8", "#b4c6da", "raie", [4, 1]), murH = papier("chambreHugo", "#7a9a86", "#6c8c78", "point", [4, 3]);
	return (<group>
		<Bx p={[0, -0.2, 0]} s={[22, 0.4, 26]} m={bois("parquet", "#c8955a", "#9a6c38", [3, 3])} r={0.01} ombre={false} />
		<Bx p={[0, 0.02, 6]} s={[4.6, 0.06, 11]} c="#a8483c" ombre={false} />
		{/* cloison de la porte : trou de 3,6 × 6,8 */}
		{[[-6.55, 9.1], [6.55, 9.1]].map(([x, w]) => <React.Fragment key={x}><Bx p={[x, 5.5, 0.12]} s={[w, 11, 0.24]} m={murC} r={0.01} /><Bx p={[x, 5.5, -0.12]} s={[w, 11, 0.24]} m={murH} r={0.01} /></React.Fragment>)}
		<Bx p={[0, 9.05, 0.12]} s={[4.0, 3.9, 0.24]} m={murC} r={0.01} /><Bx p={[0, 9.05, -0.12]} s={[4.0, 3.9, 0.24]} m={murH} r={0.01} />
		<Porte p={[0, 0, 0]} ouverte={ouverte} />
		{ouverte < 0.05 && <Targette p={[0.85, 4.1, -0.19]} ry={Math.PI} ferme={targette} s={0.95} />}
		{/* couloir */}
		<Bx p={[-7, 5.5, 6]} s={[0.4, 11, 12]} m={murC} r={0.01} ombre={false} /><Bx p={[7, 5.5, 6]} s={[0.4, 11, 12]} m={murC} r={0.01} ombre={false} />
		<Bx p={[-6.75, 6.4, 4]} s={[0.1, 2.2, 1.8]} c="#8a5a30" /><Bx p={[-6.68, 6.4, 4]} s={[0.04, 1.8, 1.4]} c="#f4d890" />
		<Bx p={[6.75, 6.2, 7]} s={[0.1, 2.6, 2]} c="#8a5a30" /><Bx p={[6.68, 6.2, 7]} s={[0.04, 2.2, 1.6]} c="#9ad0f0" />
		<Sp p={[-6.5, 1.0, 1.4]} r={0.2} m={emi("#ffd890", nuit ? 2.2 : 1)} />{nuit && <Point p={[-5.6, 1.6, 2.6]} c="#ffb060" i={26} portee={12} />}
		<Bx p={[5.4, 1.3, 1.2]} s={[2, 2.6, 1.2]} c="#8a5a30" /><Plante p={[5.4, 2.6, 1.2]} s={0.55} />
		{/* chambre d'Hugo (z < 0) */}
		<Bx p={[-9, 5.5, -6.5]} s={[0.4, 11, 13]} m={murH} r={0.01} ombre={false} /><Bx p={[9, 5.5, -6.5]} s={[0.4, 11, 13]} m={murH} r={0.01} ombre={false} /><Bx p={[0, 5.5, -13]} s={[18, 11, 0.4]} m={murH} r={0.01} ombre={false} />
		<LitMN cle="hugo" p={[-6.4, 0, -8.6]} couvre={peint("couette-hugo", 256, 256, (g) => {g.fillStyle = "#2a5a48"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#e8e0c8"; for (let y = 20; y < 256; y += 64) g.fillRect(0, y, 256, 14);}, [1, 2])} bois="#8a5a30" />
		<Fenetre p={[0.5, 6.4, -12.75]} ciel={nuit ? "#1c2a6a" : "#bfe0ff"} rideau="#3a6a9a" />
		<Bx p={[5, 2.6, -10.8]} s={[4.4, 0.25, 2.4]} m={bois("bureau", "#b4804a", "#8a5c30")} />{[-2, 2].map((x) => <Bx key={x} p={[5 + x, 1.3, -10.8]} s={[0.25, 2.6, 2.2]} c="#8a5c30" />)}
		<Cy p={[6.4, 3.6, -11.4]} r={0.06} h={1.8} c="#333333" /><Cy p={[6.2, 4.6, -11.3]} r={0.55} r2={0.25} h={0.55} c="#e8b83a" /><Bx p={[4.2, 2.8, -10.5]} s={[1.2, 0.14, 0.9]} c="#d8483c" />
		<ChaiseBois p={[4.2, 0, -8.6]} ry={Math.PI} c="#4a5a9a" />
		{([[-6, 7.2, "#d8483c", "#ffd84a"], [6, 7, "#2a4a9a", "#8ad0f0"], [3.6, 8.2, "#f2a02a", "#fbf4e0"]] as [number, number, string, string][]).map(([x, y, a, b], i) => <group key={i} position={[x, y, -12.75]}><Bx p={[0, 0, 0]} s={[2.2, 2.9, 0.06]} c={a} /><Sp p={[0, 0.3, 0.02]} r={0.65} c={b} s={[1, 1, 0.1]} /><Bx p={[0, -0.9, 0.05]} s={[1.6, 0.3, 0.02]} c={b} /></group>)}
		<Sp p={[3.2, 0.8, -6]} r={0.8} c="#f2f0ea" /><Bx p={[1.5, 0.04, -6]} s={[6, 0.06, 4.4]} c="#3a6a9a" ombre={false} />
		<Plafond w={22} d={12} z={6} c="#b8c4d4" lueur={0.08} lampe={false} /><Plafond w={18} d={13} z={-6.5} c="#9ab0a4" lueur={0.08} />
		{/* la lune dans la fenêtre, la lampe de bureau, affiches, étagères */}
		{nuit && <><Sp p={[1.6, 7.6, -12.68]} r={0.7} s={[1, 1, 0.08]} m={emi("#f4f4ff", 1.7)} ombre={false} /><Halo p={[1.6, 7.6, -12.4]} c="#b8c8ff" s={4} o={0.4} />
			<Point p={[0.5, 6, -10.5]} c="#8ab0ff" i={90} portee={20} /><Sp p={[6.15, 4.35, -11.25]} r={0.24} m={emi("#ffd890", 2.6)} ombre={false} /><Halo p={[6.1, 4.3, -11]} c="#ffb060" s={2.2} o={0.5} /><Point p={[5.2, 4.4, -9.8]} c="#ffb060" i={110} portee={20} /><Point p={[-4.5, 7, -3.5]} c="#ffc890" i={55} portee={16} /></>}
		{[-1, 1].map((k) => <group key={k} position={[k * 8.75, 6.6, -6]} rotation={[0, -k * Math.PI / 2, 0]}>
			<Bx p={[-2, 0.3, 0]} s={[2.6, 3.4, 0.06]} c={k < 0 ? "#2a3a7a" : "#c8483c"} /><Sp p={[-2, 0.7, 0.05]} r={0.75} s={[1, 1, 0.08]} c="#ffd84a" /><Bx p={[-2, -0.8, 0.05]} s={[1.9, 0.4, 0.02]} c="#f4f0e0" />
			<Bx p={[2.2, -0.6, 0.4]} s={[3.6, 0.2, 0.9]} c="#8a5c30" />{[0, 1, 2, 3, 4, 5].map((i) => <Bx key={i} p={[0.8 + i * 0.45, 0.1, 0.4]} s={[0.32, 1.1 - (i % 3) * 0.14, 0.6]} c={["#3f78c4", "#d8483c", "#f2b21c", "#56a84a"][i % 4]} />)}<Sp p={[3.6, -0.05, 0.4]} r={0.45} c="#e8e4dc" />
		</group>)}
		<group position={[4.4, 6.8, -0.3]} rotation={[0, Math.PI, 0]}><Bx p={[0, 0, 0]} s={[2.4, 3, 0.06]} c="#f2a02a" /><Sp p={[0, 0.3, 0.05]} r={0.7} s={[1, 1, 0.08]} c="#2a4a9a" /><Bx p={[0, -0.95, 0.05]} s={[1.8, 0.3, 0.02]} c="#fbf4e0" /></group>
		{t < -1 && null}
	</group>);
};

// ================================================================ la chambre de Lila
export const ChambreLilaMN: React.FC<{t: number; soir?: boolean; trempe?: boolean; rideaux?: number; sansCouverture?: boolean}> = ({t, soir, trempe, rideaux = 1, sansCouverture}) => (<group>
	<Piece w={20} d={20} plafond="#f4dce8" lueur={soir ? 0.14 : 0.3} mur={papier("lila", "#f6d8e4", "#fbeef4", "etoile", [4, 3])} />
	<LitMN cle="lila" p={[-4, 0, -6]} couvre={COUETTE()} trempe={trempe} sansCouverture={sansCouverture} />
	<Bx p={[-7.6, 1.1, -8.8]} s={[2, 2.2, 1.8]} c="#f2ead8" /><Cy p={[-7.6, 2.45, -8.8]} r={0.45} r2={0.55} h={0.5} c="#8a6ab0" /><Cy p={[-7.6, 3.2, -8.8]} r={0.5} r2={0.8} h={0.95} m={emi("#ffd9a0", soir ? 1.7 : 0.85)} />
	{soir && <Point p={[-7.2, 3.6, -7.6]} c="#ffb468" i={70} portee={18} />}
	<Fenetre p={[9.95, 6, -2]} ry={-Math.PI / 2} w={5.4} h={4.8} ciel={soir ? "#22307a" : "#cfe8ff"} rideau="#a878d8" ouvert={rideaux} />
	<Fenetre p={[2.6, 6.2, -9.95]} w={3.4} h={3.4} ciel={soir ? "#22307a" : "#cfe8ff"} rideau="#a878d8" ouvert={rideaux} />
	<Peluche p={[-1.0, 0, -8.6]} s={1.25} ry={0.3} /><Peluche p={[-5.6, 2.1, -8.9]} s={0.75} c="#f4f0e8" /><Peluche p={[-2.4, 2.1, -9.0]} s={0.7} c="#e8a0b8" />
	<Bx p={[6.6, 2.2, -9]} s={[4, 4.4, 1.6]} c="#f2ead8" />{[0.9, 2.3, 3.7].map((y, j) => <React.Fragment key={y}><Bx p={[6.6, y - 0.5, -8.18]} s={[3.6, 0.14, 0.1]} c="#d8ccb4" />{[0, 1, 2, 3, 4, 5].map((i) => <Bx key={i} p={[5.1 + i * 0.6, y, -8.1]} s={[0.36, 0.9, 0.1]} c={["#d8483c", "#3f78c4", "#f2b21c", "#56a84a", "#a878d8", "#ef7aa0"][(i + j) % 6]} />)}</React.Fragment>)}
	{[-8, -5.8, -3.6].map((x, i) => <group key={x} position={[x, 6.8 + (i % 2) * 0.4, -9.95]} rotation={[0, 0, (i - 1) * 0.06]}><Bx p={[0, 0, 0]} s={[1.7, 1.4, 0.06]} c="#ffffff" /><Sp p={[-0.3, 0.15, 0.04]} r={0.28} c={["#ffd84a", "#f26a8a", "#56a84a"][i]} s={[1, 1, 0.1]} /><Bx p={[0, -0.4, 0.04]} s={[1.4, 0.2, 0.02]} c="#56a84a" /></group>)}
	<GuirlandeLumineuse a={[-9.6, 9.4, -9.7]} b={[2, 9.4, -9.7]} mou={0.8} n={26} t={t} eclat={soir ? 2.0 : 0.9} r={0.11} />
	<Cy p={[1.5, 0.04, -1]} r={3.6} h={0.06} c="#f2b8cc" n={48} ombre={false} />
</group>);

// ================================================================ le salon (canapé, buffet à la photo, cabane)
export const SalonMN: React.FC<{t: number; cabane?: boolean; soir?: boolean; penchePhoto?: number}> = ({t, cabane, soir, penchePhoto = 0}) => (<group>
	<Piece w={26} d={22} lueur={soir ? 0.14 : 0.3} mur={papier("salon", "#e8dcc0", "#dccca8", "raie", [5, 1])} />
	<Fenetre p={[-4.5, 6, -10.95]} w={6.4} h={5} ciel={soir ? "#22307a" : "#cfe8ff"} rideau="#e8a84a" />
	{/* buffet et photo du grand-père */}
	<Bx p={[6.5, 1.6, -9.2]} s={[7, 3.2, 2.4]} m={bois("buffet", "#a8703c", "#7a4c24")} />{[-2.2, 0, 2.2].map((x) => <React.Fragment key={x}><Bx p={[6.5 + x, 1.6, -7.96]} s={[1.9, 2.5, 0.08]} c="#8a5a2e" /><Sp p={[6.5 + x + 0.6, 1.8, -7.86]} r={0.13} m={std("#e0b84a", 0.3, 0.8)} /></React.Fragment>)}
	<PhotoGrandPere p={[6.5, 3.2, -8.9]} s={0.82} penche={penchePhoto} />
	<Cy p={[3.9, 3.8, -9.2]} r={0.3} r2={0.45} h={1.1} c="#5aa8b8" />{[0, 1, 2, 3].map((i) => <Sp key={i} p={[3.6 + i * 0.22, 4.7 + (i % 2) * 0.3, -9.2 + (i % 2) * 0.2]} r={0.25} c={["#f26a8a", "#ffd84a", "#ffffff", "#ff8a3a"][i]} />)}
	<Bx p={[9.1, 3.8, -9.2]} s={[0.9, 1.1, 0.5]} c="#f4f0e8" />
	{/* canapé */}
	<group position={[8, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
		<Bx p={[0, 0.9, 0]} s={[8, 1.4, 3.2]} c="#c8584a" r={0.4} /><Bx p={[0, 2.7, -1.3]} s={[8, 2.4, 0.9]} c="#c8584a" r={0.4} />{[-4.2, 4.2].map((x) => <Bx key={x} p={[x, 1.7, 0]} s={[0.9, 2.2, 3.4]} c="#b44c40" r={0.4} />)}
		{[-1.9, 1.9].map((x, i) => <Bx key={x} p={[x, 2.3, -0.6]} s={[1.8, 1.6, 0.6]} c={["#f7e28a", "#7fd0c0"][i]} r={0.3} rot={[-0.2, 0, x * 0.05]} />)}
	</group>
	{cabane ? <Cabane p={[-3.6, 0, -3.4]} t={t} /> : <><Bx p={[-2, 1.5, -1]} s={[4.2, 0.22, 2.6]} m={bois("basse", "#c8925a", "#9a6c38")} />{[-1.8, 1.8].flatMap((x) => [-1, 1].map((z) => <Bx key={`${x}${z}`} p={[-2 + x, 0.7, -1 + z]} s={[0.2, 1.4, 0.2]} c="#8a5a30" />))}<Bx p={[-2.6, 1.72, -1]} s={[1.3, 0.22, 0.9]} c="#3f78c4" rot={[0, 0.3, 0]} /></>}
	<Cy p={[-2.5, 0.04, -1.5]} r={5.4} h={0.06} c="#5a8ab0" n={48} ombre={false} />
	<Plante p={[-11.2, 0, -8.6]} s={1.6} /><Plante p={[11.4, 0, 6]} s={1.3} />
	<Cy p={[11, 3.2, -8.8]} r={0.08} h={6.4} c="#333333" /><Cy p={[11, 6.6, -8.8]} r={0.6} r2={1.1} h={1.2} m={emi("#ffe4b0", soir ? 1.7 : 0.9)} />{soir && <Point p={[10, 6.4, -7.6]} c="#ffb060" i={80} portee={22} />}
</group>);

// ================================================================ la rue
export const RueMN: React.FC<{t: number}> = ({t}) => (<group>
	<Bx p={[0, -0.6, -20]} s={[160, 1, 100]} m={herbeM()} r={0.01} ombre={false} />
	<Bx p={[0, -0.05, 4]} s={[120, 0.2, 10]} c="#d4ccbc" ombre={false} />{Array.from({length: 30}, (_, i) => <Bx key={i} p={[-58 + i * 4, 0.07, 4]} s={[0.08, 0.02, 10]} c="#b8b0a0" ombre={false} />)}
	<Bx p={[0, -0.1, 16]} s={[120, 0.1, 14]} c="#4a4c54" ombre={false} />{Array.from({length: 16}, (_, i) => <Bx key={i} p={[-56 + i * 7.4, -0.03, 16]} s={[3, 0.02, 0.35]} c="#f4f0e0" ombre={false} />)}
	{([[-40, "#f6e8c4", "#3f78c4", "#b8553c"], [-20, "#f2c8b0", "#3a8a6a", "#6a5a8a"], [0, "#cfe4d8", "#b8483c", "#8a5a48"], [20, "#f4dc9a", "#5a6ab8", "#b86a3c"], [40, "#d8d0ec", "#3a7a8a", "#a8483c"]] as [number, string, string, string][]).map(([x, m, v, to]) => <MaisonMN key={x} p={[x, 0, -8]} s={0.85} mur={m} volet={v} toit={to} />)}
	{/* seconde rangée au fond, maisons d'en face, arbres */}
	{[-52, -30, -10, 10, 30, 52].map((x, i) => <React.Fragment key={`f${x}`}><MaisonMN p={[x, 0, -36]} s={0.8} mur={["#d8d0ec", "#f4dc9a", "#cfe4d8", "#f2c8b0"][i % 4]} volet={["#3a7a8a", "#a8483c", "#3f78c4"][i % 3]} toit={["#8a5a48", "#6a5a8a", "#b8553c"][i % 3]} /><Arbre p={[x + 10, 0, -26]} s={0.9} graine={i + 31} t={t} /></React.Fragment>)}
	{[-30, -10, 10, 30, 50].map((x, i) => <MaisonMN key={`e${x}`} p={[x, 0, 32]} ry={Math.PI} s={0.85} mur={["#f6e8c4", "#cfe4d8", "#f2c8b0", "#d8d0ec"][i % 4]} volet={["#3f78c4", "#b8483c", "#3a8a6a"][i % 3]} toit={["#b8553c", "#8a5a48", "#5a6ab8"][i % 3]} />)}
	{[-40, -20, 20, 40].map((x, i) => <Arbre key={`a${x}`} p={[x, 0, 24]} s={0.55} graine={i + 41} t={t} feuillage="feuilles" />)}
	{([[-34, "#d8483c", 10.6], [-2, "#f2b21c", 10.6], [6, "#56a84a", 10.6], [14, "#e8e4dc", 10.6], [-10, "#3f78c4", 21.4], [30, "#8a5ab0", 21.4]] as [number, string, number][]).map(([x, c, z]) => <group key={`v${x}`} position={[x, 0, z]}><Citadine c={c} mouillee={0.1} /></group>)}
	{[-30, -10, 10, 30].map((x, i) => <React.Fragment key={x}><Arbre p={[x, 0, -3]} s={0.55} graine={i + 2} t={t} feuillage="feuilles" /><Barriere p={[x + 10, 0, -3.6]} long={14} h={1.6} /></React.Fragment>)}
	{[-22, 2, 26].map((x) => <group key={x} position={[x, 0, 8.4]}><Cy p={[0, 4, 0]} r={0.18} h={8} c="#2e3440" /><Bx p={[0, 8.2, -0.5]} s={[0.8, 0.5, 1.6]} c="#2e3440" /><Sp p={[0, 7.9, -0.9]} r={0.3} m={emi("#fff2c8", 0.9)} /></group>)}
	<Fleurs p={[-8, 0, -1.6]} w={6} graine={6} /><Fleurs p={[14, 0, -1.6]} w={6} graine={9} />
	<group position={[19, 0, 14]}><Citadine c="#3f78c4" mouillee={0.2} /></group>
	<group position={[-4, 0, -24]}><Arbre p={[0, 0, 0]} s={1.2} graine={14} t={t} /></group>
</group>);

// ================================================================ la fête foraine
const courbeHuit = () => new THREE.CatmullRomCurve3([[-30, 4, -14], [-18, 18, -18], [-8, 19, -18], [0, 8, -10], [8, 3.5, -9], [16, 12, -16], [26, 14, -20], [32, 6, -26], [10, 5, -34], [-20, 6, -30]].map((p) => new THREE.Vector3(...(p as [number, number, number]))), true, "catmullrom", 0.5);
/** Point et orientation du grand huit à l'abscisse u (0…1) : pour poser le wagon et ses passagers. */
export const voieHuit = (u: number) => {const c = courbeHuit(), p = c.getPointAt(((u % 1) + 1) % 1), d = c.getTangentAt(((u % 1) + 1) % 1); return {p: [p.x, p.y, p.z] as V3, ry: Math.atan2(d.x, d.z), rx: -Math.asin(d.y)};};
/** Wagon (ouvert) : avant vers +z, plancher y 0 ; les passagers assis sont posés par le plan à z ±0,9, y −1,6. */
export const WagonMN: React.FC = () => (<group>
	<Bx p={[0, 0, 0]} s={[3.6, 0.4, 4.6]} c="#e8343c" r={0.2} />{[-1.85, 1.85].map((x) => <Bx key={x} p={[x, 0.9, 0]} s={[0.28, 1.6, 4.6]} c="#e8343c" r={0.14} />)}
	<Bx p={[0, 1.0, 2.35]} s={[3.9, 1.9, 0.4]} c="#f2b21c" r={0.3} /><Bx p={[0, 1.1, -2.35]} s={[3.9, 2.2, 0.35]} c="#e8343c" r={0.3} />
	<Cy p={[0, 1.95, 1.7]} r={0.1} h={3.4} m={std("#d8dce4", 0.25, 0.8)} rot={[0, 0, Math.PI / 2]} />
	{[-1.5, 1.5].flatMap((x) => [-1.6, 1.6].map((z) => <Cy key={`${x}${z}`} p={[x, -0.3, z]} r={0.4} h={0.3} c="#22242a" rot={[0, 0, Math.PI / 2]} />))}
</group>);
export const ForaineMN: React.FC<{t: number; u?: number; wagon?: boolean; children?: React.ReactNode}> = ({t, u = 0.3, wagon = true, children}) => {
	const geo = useMemo(() => {const c = courbeHuit(); const dec = (k: number) => new THREE.CatmullRomCurve3(Array.from({length: 200}, (_, i) => {const uu = i / 200, p = c.getPointAt(uu), d = c.getTangentAt(uu), l = new THREE.Vector3(d.z, 0, -d.x).normalize(); return p.addScaledVector(l, k).add(new THREE.Vector3(0, -0.55, 0));}), true); return [new THREE.TubeGeometry(dec(1.5), 400, 0.22, 8, true), new THREE.TubeGeometry(dec(-1.5), 400, 0.22, 8, true)];}, []);
	const v = voieHuit(u), rail = std("#d8343c", 0.35, 0.4);
	return (<group>
		<Bx p={[0, -0.5, -40]} s={[220, 1, 180]} m={peint("paves", 512, 512, (g, rr) => {g.fillStyle = "#6a6670"; g.fillRect(0, 0, 512, 512); for (let y = 0, j = 0; y < 512; y += 32, j++) for (let x = -(j % 2) * 24; x < 512; x += 48) {g.fillStyle = ["#8a8490", "#948c94", "#807c8a", "#9a9296"][Math.floor(rr() * 4)]; g.fillRect(x + 3, y + 3, 42, 26);}}, [22, 18], {roughness: 0.85})} r={0.01} ombre={false} />
		<GrandeRoue p={[-14, 0, -62]} r={20} t={t} />
		{([[-17, -8, 0.45, "#e8343c"], [-9, -22, 0.2, "#3f78c4"], [20, -6, -0.5, "#56a84a"], [27, -20, -0.3, "#e8343c"], [7, -30, 0, "#f2a02a"], [-30, -34, 0.35, "#a878d8"], [36, -38, -0.3, "#3f78c4"]] as [number, number, number, string][]).map(([x, z, a, c]) => <StandForain key={`s${x}${z}`} p={[x, 0, z]} ry={a} c={c} />)}
		{[0, 1, 2].map((i) => <React.Fragment key={`g${i}`}><GuirlandeLumineuse a={[-20 + i * 2, 9.5 - i, -10 - i * 9]} b={[2, 8.5, -14 - i * 8]} mou={1.4} n={22} t={t} eclat={1.2} r={0.2} couleurs={["#ff5a5a", "#ffd84a", "#5ac8ff", "#8aff8a"]} /><GuirlandeLumineuse a={[2, 8.5, -14 - i * 8]} b={[24 - i * 2, 9.5 - i, -10 - i * 9]} mou={1.4} n={22} t={t} eclat={1.2} r={0.2} couleurs={["#ff5a5a", "#ffd84a", "#5ac8ff", "#8aff8a"]} /></React.Fragment>)}
		{geo.map((g, i) => <mesh key={i} geometry={g} material={rail} castShadow />)}
		{Array.from({length: 90}, (_, i) => {const w = voieHuit(i / 90); return <group key={i} position={[w.p[0], w.p[1] - 0.6, w.p[2]]} rotation={[w.rx, w.ry, 0, "YXZ"]}><Bx p={[0, 0, 0]} s={[3.4, 0.2, 0.35]} c="#8a5a3a" /></group>;})}
		{Array.from({length: 30}, (_, i) => {const w = voieHuit(i / 30); return <Cy key={i} p={[w.p[0], (w.p[1] - 0.8) / 2, w.p[2]]} r={0.28} h={Math.max(0.1, w.p[1] - 0.8)} c="#eef0f4" />;})}
		{wagon && <group position={v.p} rotation={[v.rx, v.ry, 0, "YXZ"]}><WagonMN />{children}</group>}
		{([[-22, -4, "#e8343c"], [20, -3, "#3f78c4"], [34, -12, "#f2b21c"], [-36, -18, "#56a84a"]] as [number, number, string][]).map(([x, z, c], i) => <group key={i} position={[x, 0, z]}>
			<Cy p={[0, 2.4, 0]} r={4} h={4.8} c="#f6f0e0" n={12} />{Array.from({length: 6}, (_, k) => <mesh key={k} geometry={memoG(`mn-tente`, () => new THREE.ConeGeometry(4.6, 3.6, 2, 1, true, 0, Math.PI / 6))} material={std(c, 0.8)} position={[0, 6.6, 0]} rotation={[0, k * Math.PI / 3, 0]} />)}
			<mesh geometry={memoG(`mn-tente2`, () => new THREE.ConeGeometry(4.55, 3.55, 24))} material={std("#f6f0e0", 0.8)} position={[0, 6.58, 0]} /><Sp p={[0, 8.6, 0]} r={0.4} c={c} /></group>)}
		{[-13, 13].map((x) => <React.Fragment key={x}><Cy p={[x, 3.4, -2]} r={0.16} h={6.8} c="#4a4c54" /></React.Fragment>)}<GuirlandeLumineuse a={[-13, 6.8, -2]} b={[13, 6.8, -2]} mou={1.2} n={34} t={t} eclat={1.3} r={0.2} couleurs={["#ff5a5a", "#ffd84a", "#5ac8ff", "#8aff8a"]} />
		{[-26, -8, 16, 34].map((x, i) => <Sp key={x} p={[x, 16 + i * 2.4 + Math.sin(t + i) * 0.4, -30]} r={1.1} c={["#f26a8a", "#ffd84a", "#7ac8ff", "#a878e8"][i]} s={[1, 1.2, 1]} />)}
		<Banc p={[-7, 0, 2]} matiere="bois" dossier />
	</group>);
};

// ================================================================ le petit restaurant
export const RestaurantMN: React.FC<{t: number}> = ({t}) => (<group>
	<Piece w={22} d={20} mur={papier("resto", "#7a2e3e", "#8a3a4a", "raie", [5, 1])} plinthe="#3a1a1e" sol={bois("resto", "#7a4c2c", "#54301a", [3, 3])} />
	<Bx p={[0, 1.6, -9.8]} s={[22, 3.2, 0.2]} m={bois("lambris", "#8a5630", "#5e3818", [3, 1])} />
	<Cy p={[0, 2.55, -2]} r={1.75} h={0.14} c="#fbfaf4" n={40} /><Cy p={[0, 1.75, -2]} r={1.95} r2={1.75} h={1.5} c="#f4f0e8" n={40} /><Cy p={[0, 0.55, -2]} r={0.2} h={1.1} c="#3a2a1a" />
	<ChaiseBois p={[-2.9, 0, -2]} ry={Math.PI / 2} c="#4a2a18" /><ChaiseBois p={[2.9, 0, -2]} ry={-Math.PI / 2} c="#4a2a18" />
	<Cy p={[0, 2.95, -2.6]} r={0.09} h={0.7} c="#f6eed8" /><Sp p={[0, 3.45 + Math.sin(t * 9) * 0.02, -2.6]} r={0.09} m={emi("#ffb050", 3)} s={[1, 1.9, 1]} /><Halo p={[0, 3.45, -2.6]} c="#ffb060" s={1.4} o={0.5} /><Point p={[0, 3.8, -2.4]} c="#ffa850" i={14} portee={9} />
	{[-1.05, 1.05].map((x) => <React.Fragment key={x}><Cy p={[x, 2.65, -1.3]} r={0.5} h={0.05} c="#ffffff" /><Cy p={[x * 0.55, 2.95, -2.9]} r={0.16} r2={0.05} h={0.5} m={memoM("mn-verre", () => new THREE.MeshPhysicalMaterial({color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.4}))} /></React.Fragment>)}
	<Cy p={[0.6, 3.0, -2.2]} r={0.17} h={0.8} c="#7ab0c8" /><Sp p={[0.6, 3.6, -2.2]} r={0.22} c="#d8283c" />
	<Fenetre p={[-5.5, 6, -9.75]} w={4.6} h={4} ciel="#3a2a6a" rideau="#c8505a" /><Fenetre p={[5.5, 6, -9.75]} w={4.6} h={4} ciel="#3a2a6a" rideau="#c8505a" />
	<Bx p={[0, 6.6, -9.8]} s={[3, 2.4, 0.15]} c="#d8b054" /><Bx p={[0, 6.6, -9.7]} s={[2.6, 2, 0.06]} c="#2a6a7a" /><Sp p={[0.5, 6.9, -9.65]} r={0.4} c="#f2c84a" s={[1, 1, 0.1]} />
	{[-8.8, 8.8].map((x) => <React.Fragment key={x}><Sp p={[x, 7.6, -9]} r={0.45} m={emi("#ffcf8a", 1.8)} /><Point p={[x * 0.95, 7.4, -8]} c="#ffb060" i={40} portee={16} /></React.Fragment>)}
	<Plante p={[-8.6, 0, -7.6]} s={1.4} /><Plante p={[8.6, 0, -7.6]} s={1.4} />
	<GuirlandeLumineuse a={[-10, 9.6, -9.6]} b={[10, 9.6, -9.6]} mou={0.9} n={36} t={t} eclat={1.6} r={0.11} />
</group>);

// ================================================================ le cabinet du médecin
const texRadio = () => peint("radio", 512, 384, (g) => {
	g.fillStyle = "#0a1a30"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "rgba(190,230,255,0.85)"; g.lineCap = "round";
	g.lineWidth = 26; g.beginPath(); g.moveTo(256, 30); g.lineTo(256, 350); g.stroke();
	for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {g.lineWidth = 14; g.beginPath(); g.moveTo(256, 80 + i * 36); g.quadraticCurveTo(256 + s * 110, 60 + i * 36, 256 + s * (150 - i * 6), 130 + i * 34); g.stroke();}
});
export const CabinetMN: React.FC<{t: number; ecart?: number; bureau?: boolean}> = ({t, ecart = 2.6, bureau = true}) => (<group>
	<Piece w={22} d={20} mur={peint("mur-cabinet", 64, 64, (g) => {g.fillStyle = "#dfe8e4"; g.fillRect(0, 0, 64, 64);})} sol={peint("lino", 256, 256, (g, r) => {g.fillStyle = "#b8c4c8"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) {g.fillStyle = r() > 0.5 ? "#c8d4d8" : "#a4b0b6"; g.fillRect(r() * 256, r() * 256, 3, 3);}}, [4, 4])} plinthe="#8aa49c" />
	<Bx p={[-4.6, 6.6, -9.8]} s={[4.6, 3.6, 0.2]} c="#e8ecf0" /><Bx p={[-4.6, 6.6, -9.66]} s={[4.1, 3.1, 0.04]} m={memoM("mn-radio", () => new THREE.MeshBasicMaterial({map: (texRadio() as THREE.MeshStandardMaterial).map, color: new THREE.Color(1.3, 1.3, 1.3), toneMapped: false}))} ombre={false} />
	{bureau && <>
	<Bx p={[0, 2.5, -3]} s={[7, 0.25, 2.8]} m={bois("bureau-med", "#a8703c", "#7a4c24")} /><Bx p={[0, 1.25, -1.9]} s={[6.6, 2.3, 0.2]} c="#8a5a30" />{[-3.3, 3.3].map((x) => <Bx key={x} p={[x, 1.25, -3]} s={[0.25, 2.5, 2.6]} c="#8a5a30" />)}
	<Bx p={[2.2, 3.55, -3.2]} s={[2, 1.4, 0.14]} c="#22242a" rot={[0, -0.6, 0]} /><Cy p={[2.2, 2.75, -3.2]} r={0.1} h={0.4} c="#22242a" /><Bx p={[-1.4, 2.68, -2.6]} s={[1.6, 0.05, 1.1]} c="#fbfaf4" rot={[0, 0.2, 0]} /><Cy p={[-2.8, 2.95, -3.4]} r={0.2} h={0.6} c="#3f78c4" />
	<ChaiseBois p={[0, 0, -6.2]} c="#2a4a6a" />
	</>}
	<ChaiseBois p={[-ecart, 0, 0.6]} ry={Math.PI} c="#4a8a8a" /><ChaiseBois p={[ecart, 0, 0.6]} ry={Math.PI} c="#4a8a8a" />
	<Bx p={[6.4, 3.4, -9.2]} s={[5, 6.8, 1.4]} c="#f4f6f8" />{[1.4, 3.2, 5].map((y, j) => <React.Fragment key={y}><Bx p={[6.4, y - 0.65, -8.45]} s={[4.6, 0.14, 0.1]} c="#c8d0d8" />{[0, 1, 2, 3, 4, 5].map((i) => <Bx key={i} p={[4.6 + i * 0.72, y, -8.4]} s={[0.45, 1.1 - (i % 3) * 0.15, 0.1]} c={["#3f78c4", "#56a84a", "#d8ccb4", "#c8584a"][(i + j) % 4]} />)}</React.Fragment>)}
	<Fenetre p={[-10.95, 6, -2]} ry={Math.PI / 2} ciel="#d8e8f8" /><Plante p={[-9.2, 0, -8.4]} s={1.4} />
	<Cy p={[1.2, 7.6, -9.8]} r={0.8} h={0.14} c="#22242a" rot={[Math.PI / 2, 0, 0]} /><Cy p={[1.2, 7.6, -9.72]} r={0.68} h={0.06} c="#fbfaf4" rot={[Math.PI / 2, 0, 0]} /><Bx p={[1.2, 7.85, -9.66]} s={[0.07, 0.5, 0.02]} c="#22242a" /><Bx p={[1.38, 7.6, -9.66]} s={[0.36, 0.07, 0.02]} c="#22242a" />
	{t < -1 && null}
</group>);

// ================================================================ la chambre d'hôpital
export const HopitalMN: React.FC<{t: number; aube?: boolean; eclair?: number; bpm?: number; sansMoniteur?: boolean; porteOuverte?: number}> = ({t, aube, eclair = 0, bpm = 92, sansMoniteur, porteOuverte = 0}) => (<group>
	<Piece w={22} d={20} mur={peint("mur-hop", 64, 64, (g) => {g.fillStyle = "#cfe2e4"; g.fillRect(0, 0, 64, 64);})} sol={peint("sol-hop", 256, 256, (g) => {g.fillStyle = "#c4ccd4"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#aab4be"; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256);}, [5, 5])} plinthe="#7a9aa4" />
	<LitHopital p={[-2, 0, -4]} />
	<Oreiller p={[-2, 2.35, -7.1]} w={3} d={1.8} />
	{!sansMoniteur && <Moniteur p={[1.9, 0, -8.2]} ry={-0.25} t={t} bpm={bpm} />}<Perfusion p={[-5.4, 0, -7.6]} vers={[2.2, 2.7, 1.8]} />
	<Fenetre p={[3.2, 6.6, -9.9]} w={5.2} h={4.4} ciel={aube ? "#ffb884" : eclair > 0.3 ? "#b8a8ff" : "#141a4a"} rideau="#7ab0b8" ouvert={1} />
	{!aube && <group position={[3.2, 6.6, -9.72]}>{Array.from({length: 46}, (_, i) => {const r = alea(i * 13 + 1); const x = (r() - 0.5) * 4.6, y = 2 - ((r() * 4 + t * (7 + r() * 3)) % 4); return <Bx key={i} p={[x, y, 0]} s={[0.03, 0.4, 0.01]} m={emi("#8a9ad8", 0.9)} rot={[0, 0, 0.18]} ombre={false} />;})}</group>}
	<Porte p={[7.8, 0, -9.75]} c="#8fb6c4" w={3.4} ouverte={porteOuverte} />{porteOuverte > 0 && <Bx p={[7.8, 3.35, -9.86]} s={[3.4, 6.7, 0.1]} m={emi("#ffe2b0", 0.75)} r={0.01} ombre={false} />}
	<Bx p={[-7.8, 1.3, -8.4]} s={[2.4, 2.6, 2]} c="#f4f6f8" /><Cy p={[-7.6, 3.1, -8.4]} r={0.22} h={0.9} c="#7ab0c8" /><Peluche p={[-8.3, 2.6, -8.2]} s={0.55} />
	<ChaiseBois p={[3.4, 0, -3.4]} ry={-Math.PI / 2} c="#4a7a9a" />
	<Bx p={[-6, 8.6, -9.8]} s={[3.2, 0.4, 0.3]} c="#e6e9ee" /><Bx p={[-6, 8.35, -9.7]} s={[2.8, 0.1, 0.2]} m={emi("#e8f0ff", aube ? 1 : 1.8)} ombre={false} />
	<Point p={[-5, 7.6, -7.6]} c="#c8d4ff" i={30} portee={16} />
	{eclair > 0 && <Point p={[3.2, 6.6, -8]} c="#b090ff" i={260 * eclair} portee={26} />}
</group>);

// ================================================================ le toit au lever du soleil
const facadeVille = (c: string) => peint(`ville-${c}`, 256, 256, (g, r) => {
	g.fillStyle = c; g.fillRect(0, 0, 256, 256);
	for (let y = 14; y < 256; y += 42) for (let x = 12; x < 256; x += 40) {g.fillStyle = r() > 0.82 ? "#ffd890" : "#4a5280"; g.fillRect(x, y, 20, 26);}
}, [1, 2], {emissive: "#201420", emissiveIntensity: 0.4});
export const ToitMN: React.FC<{t: number; lever?: number; porte?: number}> = ({t, lever = 0.5, porte = 0}) => {
	const r = alea(4021);
	return (<group>
		<Bx p={[0, -1, 0]} s={[26, 2, 22]} m={peint("gravier", 256, 256, (g, rr) => {g.fillStyle = "#8a847c"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) {g.fillStyle = ["#9a948a", "#726c66", "#a8a298"][i % 3]; g.fillRect(rr() * 256, rr() * 256, 3, 3);}}, [6, 5])} r={0.05} />
		{/* rebord (parapet) au fond et à droite */}
		<Bx p={[0, 0.8, -10.6]} s={[26, 1.6, 0.9]} c="#b8a898" /><Bx p={[0, 1.7, -10.6]} s={[26.4, 0.3, 1.2]} c="#d8ccbc" /><Bx p={[12.6, 0.8, 0]} s={[0.9, 1.6, 21]} c="#b8a898" /><Bx p={[12.6, 1.7, 0]} s={[1.2, 0.3, 21.4]} c="#d8ccbc" />
		{/* édicule de l'escalier : le mur contre lequel Hugo s'assoit (face +x), sa porte (face +z) */}
		<Bx p={[-10.4, 4, -2.4]} s={[5, 8, 7]} m={peint("brique-toit", 256, 256, (g, rr) => {g.fillStyle = "#8a5448"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 24) for (let x = -(y / 24 % 2) * 30; x < 256; x += 60) {g.fillStyle = ["#b86e58", "#a8624e", "#c47a62"][Math.floor(rr() * 3)]; g.fillRect(x + 3, y + 3, 54, 18);}}, [2, 3])} />
		<Bx p={[-10.4, 8.2, -2.4]} s={[5.6, 0.4, 7.6]} c="#5a5058" />
		<Porte p={[-10.4, 0, 1.2]} c="#5a7a8a" w={2.6} ouverte={porte} />
		{([[6.5, -7.4], [9.6, -4]] as [number, number][]).map(([x, z]) => <group key={x} position={[x, 0, z]}><Bx p={[0, 1.1, 0]} s={[2.8, 2, 2.2]} c="#c8ccd2" /><Cy p={[0, 2.15, 0]} r={0.85} h={0.14} c="#5a6068" /><Bx p={[0, 2.25, 0]} s={[1.6, 0.06, 0.16]} c="#3a3e46" rot={[0, t * 3, 0]} />{[-0.6, -0.2, 0.2, 0.6].map((d) => <Bx key={d} p={[0, 1.1 + d, 1.12]} s={[2.3, 0.14, 0.05]} c="#8a9098" />)}</group>)}
		<Plante p={[3.2, 0, -9.2]} s={0.95} /><Plante p={[-6.6, 0, -9]} s={1.2} /><Plante p={[11, 0, 3]} s={0.8} />
		<Cy p={[-12.2, 10.6, -4]} r={0.07} h={4.6} c="#3a3e46" /><Bx p={[-12.2, 12, -4]} s={[1.6, 0.08, 0.08]} c="#3a3e46" />
		{/* toit encombré : climatiseurs, cheminées, antennes, parabole, gaines, rambarde sur le parapet */}
		{([[-2.6, -8.6, 1], [0.4, -9, 0.75], [8.8, 3.5, 1.1]] as [number, number, number][]).map(([x, z, k]) => <group key={`c${x}`} position={[x, 0, z]} scale={k}><Bx p={[0, 0.8, 0]} s={[2.2, 1.5, 1.5]} c="#d4d8de" /><Cy p={[-0.4, 0.8, 0.78]} r={0.55} h={0.08} c="#4a505a" rot={[Math.PI / 2, 0, 0]} />{[0.3, 0.55, 0.8].map((d) => <Bx key={d} p={[0.65, d + 0.3, 0.78]} s={[0.6, 0.1, 0.05]} c="#8a9098" />)}</group>)}
		{([[-7.6, -7.2, 3.4], [-4.8, -9.2, 2.2], [11, -8.6, 2.8]] as [number, number, number][]).map(([x, z, h]) => <group key={`h${x}`} position={[x, 0, z]}><Bx p={[0, h / 2, 0]} s={[1.1, h, 1.1]} c="#a86a52" /><Bx p={[0, h + 0.15, 0]} s={[1.4, 0.3, 1.4]} c="#6a5058" /><Cy p={[0, h + 0.7, 0]} r={0.25} h={0.8} c="#4a4448" /></group>)}
		{([[-9.2, -3, 6], [7.6, -9.6, 5.4], [-11.6, 0, 4]] as [number, number, number][]).map(([x, z, h], i) => <group key={`a${x}`} position={[x, i === 1 ? 0 : 8.4, z]}><Cy p={[0, h / 2, 0]} r={0.06} h={h} c="#3a3e46" />{[0.55, 0.75, 0.95].map((k, j) => <Bx key={k} p={[0, h * k, 0]} s={[1.6 - j * 0.35, 0.07, 0.07]} c="#3a3e46" />)}</group>)}
		<group position={[-9.2, 9.2, -0.8]} rotation={[-0.5, 0.6, 0]}><Cy p={[0, 0, 0]} r={1} r2={0.4} h={0.35} c="#e8eaee" rot={[Math.PI / 2, 0, 0]} /><Cy p={[0, 0, 0.5]} r={0.05} h={1} c="#4a4e56" rot={[Math.PI / 2, 0, 0]} /></group>
		<Cy p={[3, 0.35, -9.4]} r={0.3} h={9} c="#9aa0aa" rot={[0, 0, Math.PI / 2]} />
		{Array.from({length: 17}, (_, i) => <Cy key={`r${i}`} p={[-12.6 + i * 1.57, 2.7, -10.6]} r={0.06} h={1.8} c="#4a4e5a" />)}<Cy p={[0, 3.55, -10.6]} r={0.09} h={26} c="#4a4e5a" rot={[0, 0, Math.PI / 2]} />
		{Array.from({length: 13}, (_, i) => <Cy key={`rx${i}`} p={[12.6, 2.7, -9 + i * 1.6]} r={0.06} h={1.8} c="#4a4e5a" />)}<Cy p={[12.6, 3.55, 0]} r={0.09} h={21} c="#4a4e5a" rot={[Math.PI / 2, 0, 0]} />
		<Plante p={[1.8, 0, -9.3]} s={0.7} /><Plante p={[-8.4, 0, -9.2]} s={0.9} />
		{/* la ville en bas : trois plans de profondeur, toits détaillés, châteaux d'eau */}
		{[{n: 34, z: -30, dz: 30, bas: -26, amp: 16, w: 9}, {n: 50, z: -72, dz: 50, bas: -20, amp: 20, w: 11}, {n: 60, z: -140, dz: 70, bas: -16, amp: 24, w: 13}].flatMap((q, k) => Array.from({length: q.n}, (_, i) => {
			const x = (r() - 0.5) * (150 + k * 110), z = q.z - r() * q.dz, w = q.w * (0.6 + r() * 0.8), haut = q.bas + r() * q.amp + (r() > 0.9 ? 10 : 0), c = ["#c8867a", "#a87a9a", "#d8a878", "#8a7aa8", "#b89a9a"][(i + k) % 5];
			return <group key={`${k}-${i}`}><Bx p={[x, haut - 25, z]} s={[w, 50, w]} m={facadeVille(c)} r={0.01} ombre={false} /><Bx p={[x, haut + 0.3, z]} s={[w + 0.5, 0.6, w + 0.5]} c="#6a5468" r={0.01} ombre={false} />
				{i % 3 === 0 && <Bx p={[x + w * 0.2, haut + 1.4, z]} s={[w * 0.3, 1.8, w * 0.3]} c="#8a6a70" ombre={false} />}
				{i % 7 === 2 && <group position={[x - w * 0.15, haut + 0.6, z]}><Cy p={[0, 3.4, 0]} r={1.7} h={2.8} c="#8a5a4a" ombre={false} /><Cy p={[0, 5.3, 0]} r={0.1} r2={1.9} h={1} c="#5a4448" ombre={false} />{[-1, 1].map((d) => <Cy key={d} p={[d, 1, 0]} r={0.14} h={2.4} c="#4a3c44" ombre={false} />)}</group>}
				{i % 11 === 5 && <Cy p={[x, haut + 4, z]} r={0.18} h={8} c="#4a3c50" ombre={false} />}</group>;
		}))}
		<Bx p={[0, -57, -120]} s={[600, 2, 380]} c="#7a5a70" ombre={false} />
		{/* le soleil qui se lève (lever 0 = sous l'horizon, 1 = haut) */}
		<group position={[-30, -14 + lever * 26, -230]}><mesh geometry={memoG("mn-soleil", () => new THREE.CircleGeometry(13, 48))} material={memoM("mn-soleil", () => new THREE.MeshBasicMaterial({color: new THREE.Color("#ffd68a").multiplyScalar(1.5), toneMapped: false, fog: false}))} /><Halo p={[0, 0, 1]} c="#ff9a50" s={90} o={0.55} /></group>
		<NuagesVolume centre={[0, 34, -260]} etendue={[360, 60]} epaisseur={34} n={16} taille={0.22} seed={5} t={t} vitesse={0.6} ombre="#b06a9a" lueur="#8a4a5a" trous={[[-30, -240, 34]]} />
	</group>);
};

// ================================================================ l'orage : route, jardins, haie
const ECLAIR: [number, number][] = [[0, 0], [-2.6, -5], [0.2, -6.4], [-2.2, -12], [0.4, -13], [-1.4, -20], [-0.4, -27]];
export const OrageMN: React.FC<{t: number; eclair?: number; z?: number}> = ({t, eclair = 0}) => (<group>
	<Bx p={[0, -0.6, -20]} s={[140, 1, 120]} m={herbeM(true)} r={0.01} ombre={false} />
	<Bx p={[0, -0.05, 4]} s={[120, 0.1, 12]} m={memoM("mn-route", () => new THREE.MeshStandardMaterial({color: "#262a3a", roughness: 0.18, metalness: 0.45}))} r={0.01} ombre={false} />
	{Array.from({length: 16}, (_, i) => <Bx key={i} p={[-56 + i * 7.4, 0.02, 4]} s={[3, 0.02, 0.35]} c="#c8c8d4" ombre={false} />)}
	{Array.from({length: 22}, (_, i) => {const r = alea(i * 29 + 7); const x = (r() - 0.5) * 36, z = -6 + r() * 16; return <group key={i}><Cy p={[x, 0.025, z]} r={0.7 + r() * 1.3} h={0.02} m={memoM("mn-flaque", () => new THREE.MeshStandardMaterial({color: "#4a4a86", roughness: 0.04, metalness: 0.85}))} ombre={false} />
		<mesh geometry={memoG("mn-onde", () => new THREE.TorusGeometry(1, 0.03, 4, 32))} material={emi("#8a90d0", 0.7)} position={[x + 0.2, 0.05, z]} rotation={[Math.PI / 2, 0, 0]} scale={0.15 + ((t * 1.6 + r()) % 1) * 0.7} /></group>;})}
	{/* haie à sauter (dans les jardins) */}
	{Array.from({length: 26}, (_, i) => <Sp key={i} p={[-16 + i * 1.3, 1.0, -10]} r={1.15} c={["#1f4a3a", "#28584a", "#1a3e34"][i % 3]} s={[1, 1.05, 0.9]} />)}
	<Barriere p={[-12, 0, -3.4]} long={16} h={1.8} /><Barriere p={[13, 0, -3.4]} long={16} h={1.8} />
	{[-26, -6, 15, 34].map((x, i) => <MaisonMN key={x} p={[x, 0, -22]} s={0.82} mur={["#8a86a8", "#7a8aa0", "#948a9c", "#808aa4"][i]} volet="#3a4a7a" toit="#4a3a5a" lum={i % 2 ? 0.9 : 0} />)}
	<Arbre p={[-13, 0, -13]} s={0.75} graine={5} t={t * 3} cols={["#1e4a44", "#17383a", "#285a4e"]} /><Arbre p={[12, 0, -14]} s={0.85} graine={7} t={t * 3} cols={["#1e4a44", "#17383a", "#285a4e"]} />
	<group position={[-20, 0, 8]} rotation={[0, 0.1, 0]}><Citadine c="#5a3a6a" mouillee={1} /></group>
	{[-18, 8].map((x) => <group key={x} position={[x, 0, -2.6]}><Cy p={[0, 4, 0]} r={0.16} h={8} c="#22263a" /><Sp p={[0, 8, 0]} r={0.45} m={emi("#ffd890", 1.8)} /><Halo p={[0, 8, 0]} c="#ffc070" s={3.4} o={0.45} /><Point p={[0, 7.6, 1.2]} c="#ffb060" i={60} portee={18} /></group>)}
	<PluieCamera t={t} n={3000} o={0.42} vent={[0.2, 0.05]} /><RideauxPluie t={t} rayon={55} o={0.22} />
	{eclair > 0 && <><Point p={[-6, 16, -12]} c="#b890ff" i={900 * eclair} portee={70} />
		<group position={[-12, 34, -60]}>{ECLAIR.slice(1).map((q, i) => {const a = ECLAIR[i], dx = q[0] - a[0], dy = q[1] - a[1]; return <Bx key={i} p={[(a[0] + q[0]) / 2, (a[1] + q[1]) / 2, 0]} s={[0.6 - i * 0.07, Math.hypot(dx, dy) + 0.4, 0.2]} m={emi("#d8c0ff", 3 * eclair)} rot={[0, 0, -Math.atan2(dx, dy)]} r={0.01} ombre={false} />;})}</group></>}
</group>);
