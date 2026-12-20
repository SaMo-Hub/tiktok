// « Le cadeau vide » partie 2 (a35) : les deux personnages du souvenir d'Anselme (flashback sépia, il y a cent ans).
//  - ANSELME_JEUNE : ado de 15 ans, cheveux noirs, casquette de laine, manteau trop grand, élimé et rapiécé, d'un autre temps.
//  - DONNEUR : celui qui pose les cadeaux (souvenir) : silhouette voûtée en longue cape à capuche brun-rouge, JAMAIS de face
//    (visage nu sous la capuche), on ne voit que son dos et ses mains. Cape = manteau long peint + drapé 3D dans le dos + capuche.
// Les tenues sont peintes ici et enregistrées dans MODELES_TENUE (même mécanisme que TenuesCadeauVide.ts, sans le toucher).
import React from "react";
import * as THREE from "three";
import {Tenue4, mat4} from "./Perso4";
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_TENUE} from "./Tenues4";
import {Bonnet} from "./AccessoiresHiver";
import {figurantHiver} from "./TroupeHiver";

const h = React.createElement;
const rad = THREE.MathUtils.degToRad;
const fond = (g: G, c: string, w: number, hh: number, seed: number, t = 0.07) => {g.fillStyle = c; g.fillRect(0, 0, w, hh); trame(g, 0, 0, w, hh, 4, t); grain(g, 0, 0, w, hh, Math.round(w * hh / 50), alea(seed), 0.07, 2);};
const bande = (g: G, y: number, hh: number, w: number, c: string) => {g.fillStyle = c; g.fillRect(0, y, w, hh);};
const effiloche = (g: G, y: number, w: number, c: string, seed: number, long = 26) => {const r = alea(seed); g.fillStyle = c; for (let x = 0; x < w; x += 5 + r() * 6) g.fillRect(x, y, 2 + r() * 3, 6 + r() * long);};
const usure = (g: G, w: number, hh: number, c: string, seed: number, n = 14) => {
	const r = alea(seed);
	for (let i = 0; i < n; i++) {g.fillStyle = r() < 0.6 ? nuance(c, 1.14 + r() * 0.1) : nuance(c, 0.8); g.globalAlpha = 0.25 + r() * 0.25; g.beginPath(); g.ellipse(r() * w, r() * hh, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7); g.fill();}
	g.globalAlpha = 1;
};
const piece = (g: G, x: number, y: number, w: number, hh: number, c: string, fil: string, rot = 0) => {
	g.save(); g.translate(x + w / 2, y + hh / 2); g.rotate(rot);
	g.fillStyle = nuance(c, 0.7); g.fillRect(-w / 2 + 3, -hh / 2 + 4, w, hh); g.fillStyle = c; g.fillRect(-w / 2, -hh / 2, w, hh); trame(g, -w / 2, -hh / 2, w, hh, 3, 0.1);
	g.strokeStyle = fil; g.lineWidth = 4; g.setLineDash([8, 8]); g.strokeRect(-w / 2 + 7, -hh / 2 + 7, w - 14, hh - 14); g.setLineDash([]); g.restore();
};

// ---------------------------------------------------------------- Anselme jeune : manteau d'un autre temps, trop grand, élimé
const J = {drap: "#6a5a48", fonce: "#4a3e30", fil: "#d8cfb8", p1: "#4a5a4e", p2: "#8a6a46", pantalon: "#3a3028", botte: "#2a1e16"};
MODELES_TENUE.anselmeJeune = {
	torse: (g: G, dos: boolean) => {
		fond(g, J.drap, 512, 512, 301, 0.09); usure(g, 512, 512, J.drap, 302, 20);
		if (!dos) {
			g.strokeStyle = J.fonce; g.lineWidth = 6; g.beginPath(); g.moveTo(262, 30); g.lineTo(256, 512); g.stroke();
			for (const y of [150, 270, 390]) {g.fillStyle = "#2a2018"; g.beginPath(); g.arc(290, y, 13, 0, 7); g.fill(); g.fillStyle = "#6a5030"; g.beginPath(); g.arc(289, y - 2, 10, 0, 7); g.fill();}
			piece(g, 60, 280, 130, 100, J.p1, J.fil, -0.07); piece(g, 350, 110, 90, 80, J.p2, J.fil, 0.09);
			g.fillStyle = J.fonce; g.beginPath(); g.ellipse(256, 0, 176, 62, 0, 0, Math.PI); g.fill();
		} else {piece(g, 220, 200, 150, 120, J.p2, J.fil, 0.05); g.strokeStyle = J.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 340); g.lineTo(256, 512); g.stroke();}
		bande(g, 470, 42, 512, J.fonce); effiloche(g, 500, 512, J.fonce, 303, 30);
	},
	cote: (g: G) => {fond(g, J.drap, 256, 512, 304, 0.09); usure(g, 256, 512, J.drap, 305, 6); bande(g, 470, 42, 256, J.fonce); effiloche(g, 500, 256, J.fonce, 306, 30);},
	manche: (g: G) => {fond(g, J.drap, 256, 396, 307, 0.09); usure(g, 256, 396, J.drap, 308, 8); piece(g, 60, 150, 100, 84, J.p1, J.fil, 0.1); bande(g, 300, 96, 256, J.fonce); effiloche(g, 372, 256, J.fonce, 309, 24);},
	jambe: (g: G) => {fond(g, J.pantalon, 256, 512, 310, 0.06); g.fillStyle = J.botte; g.fillRect(0, 350, 256, 162); g.fillStyle = "#4a3828"; g.fillRect(0, 350, 256, 12);},
};
/** Anselme à 15 ans (flashback) : cheveux noirs, casquette de laine sombre, le même âge que Sam mais plus pauvre. */
export const ANSELME_JEUNE: Tenue4 = (() => {
	const b = figurantHiver(1501, {genre: "garcon", bonnet: false});
	return {...b, cheveux: "#0e0c10", cheveux2: "#2a2430", echarpe: undefined, taille: 0.97,
		habit: {type: "mesure", modele: "anselmeJeune", c1: J.drap}, extraTete: h(Bonnet, {c: "#3a3a40", revers: "#2a2a30", pompon: null, r: 0.76, bas: 0.34})} as Tenue4;
})();

// ---------------------------------------------------------------- le Donneur : longue cape brun-rouge, capuche
const D = {drap: "#6a2e24", fonce: "#3e1a14", fil: "#b89878"};
MODELES_TENUE.donneur = {
	torse: (g: G, dos: boolean) => {fond(g, D.drap, 512, 512, 321, 0.08); usure(g, 512, 512, D.drap, 322, 16);
		if (dos) {g.strokeStyle = D.fonce; g.lineWidth = 7; g.beginPath(); g.moveTo(256, 60); g.lineTo(256, 512); g.stroke();}
		else {g.fillStyle = D.fonce; g.fillRect(250, 0, 12, 512);}
		bande(g, 480, 32, 512, D.fonce);},
	cote: (g: G) => {fond(g, D.drap, 256, 512, 323, 0.08); bande(g, 480, 32, 256, D.fonce);},
	manche: (g: G) => {fond(g, D.drap, 256, 396, 324, 0.08); usure(g, 256, 396, D.drap, 325, 6); bande(g, 330, 66, 256, D.fonce); effiloche(g, 380, 256, D.fonce, 326, 14);},
	jambe: (g: G) => {fond(g, D.drap, 256, 512, 327, 0.08); bande(g, 440, 72, 256, D.fonce);},
};
/** Capuche (repère `extraTete`) : coque autour de la tête, pointe tombante dans le dos, ourlet foncé ; couvre aussi le visage (jamais de face). */
export const Capuche: React.FC<{c?: string}> = ({c = D.drap}) => (
	<group>
		<mesh material={mat4(c, 0.95)} position={[0, 0.06, -0.06]} scale={[0.7, 0.72, 0.74]} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
		<mesh material={mat4(c, 0.95)} position={[0, -0.22, -0.62]} rotation={[rad(-62), 0, 0]} scale={[1, 1, 1]} castShadow><coneGeometry args={[0.46, 0.95, 14]} /></mesh>
		<mesh material={mat4(D.fonce, 0.95)} position={[0, 0.1, -0.74]} scale={[0.05, 0.62, 0.03]}><boxGeometry args={[1, 1, 1]} /></mesh>
		<mesh material={mat4(D.fonce, 0.95)} position={[0, -0.18, -0.3]} rotation={[rad(90), 0, 0]}><torusGeometry args={[0.64, 0.05, 6, 22]} /></mesh>
		<mesh material={mat4(D.fonce, 0.95)} position={[0, 0.06, 0.32]} rotation={[rad(90), 0, 0]} scale={[1, 1, 1]}><torusGeometry args={[0.52, 0.06, 6, 22]} /></mesh>
	</group>
);
/** Drapé de la cape dans le dos (repère `extraBassin` : pieds à y 0, hanches à y 2, épaules à y 4) : demi-cloche ouverte vers le bas. */
export const CapeDos: React.FC<{c?: string}> = ({c = D.drap}) => (
	<mesh material={mat4(c, 0.95)} position={[0, 2.05, -0.02]} castShadow><cylinderGeometry args={[0.92, 1.35, 3.9, 22, 4, true, rad(100), rad(160)]} /></mesh>
);
export const DONNEUR: Tenue4 = {peau: "#c8a088", cheveux: "#2a1a14", coiffure: "chauve", visageNu: true, taille: 1.04,
	habit: {type: "mesure", modele: "donneur", c1: D.drap}, extraTete: h(Capuche, {}), extraBassin: h(CapeDos, {})} as Tenue4;

// ---------------------------------------------------------------- foule d'époque (flashback) : chapeaux melon et hauts-de-forme, pas de bonnets
/** Chapeau d'un autre temps (repère `extraTete`) : melon (rond) ou haut-de-forme (cylindre) à bord étroit. */
export const ChapeauEpoque: React.FC<{c?: string; haut?: boolean}> = ({c = "#2a2622", haut = false}) => (
	<group position={[0, 0.5, -0.02]} rotation={[rad(-4), 0, rad(3)]}>
		<mesh material={mat4(c, 0.85)} scale={[1.0, 0.06, 1.0]} castShadow><cylinderGeometry args={[0.8, 0.8, 1, 22]} /></mesh>
		{haut
			? <mesh material={mat4(c, 0.8)} position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.52, 0.56, 0.84, 20]} /></mesh>
			: <mesh material={mat4(c, 0.8)} position={[0, 0.05, 0]} scale={[0.56, 0.5, 0.56]} castShadow><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>}
		<mesh material={mat4("#6a5a48", 0.9)} position={[0, haut ? 0.12 : 0.06, 0]} scale={[1, 1, 1]}><cylinderGeometry args={[haut ? 0.575 : 0.57, haut ? 0.575 : 0.57, 0.07, 20]} /></mesh>
	</group>
);
const COUL_EPOQUE = ["#2a2622", "#3a2e26", "#4a4034", "#222630", "#3a3a3e"];
/** Habitant d'il y a cent ans : manteau sobre (couleurs de `figurantHiver`), chapeau melon ou haut-de-forme, ni bonnet ni écharpe vive. */
export const figurantEpoque = (graine: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => {
	const b = figurantHiver(graine, {genre: o.genre, bonnet: false});
	return {...b, echarpe: undefined, extraTete: h(ChapeauEpoque, {c: COUL_EPOQUE[graine % COUL_EPOQUE.length], haut: graine % 3 === 0})} as Tenue4;
};

/** Lanterne à main (repère `extraMainD/G`) : cage de fer, verre chaud, anneau ; vraie lumière chaude (`lumiere` 0 = aucune). */
export const LanterneMain: React.FC<{t?: number; lumiere?: number}> = ({t = 0, lumiere = 16}) => {
	const f = 1 + Math.sin(t * 9) * 0.05 + Math.sin(t * 23 + 1) * 0.03;
	return (
		<group position={[0, -0.55, 0.15]} scale={0.8}>
			<mesh material={mat4("#1e1b22", 0.5, 0.7)} position={[0, 0.0, 0]}><boxGeometry args={[0.5, 0.08, 0.5]} /></mesh>
			<mesh position={[0, 0.34, 0]}><boxGeometry args={[0.42, 0.56, 0.42]} /><meshBasicMaterial color={[2.4 * f, 1.6 * f, 0.7 * f]} toneMapped={false} /></mesh>
			<mesh material={mat4("#1e1b22", 0.5, 0.7)} position={[0, 0.7, 0]}><coneGeometry args={[0.36, 0.28, 4]} /></mesh>
			<mesh material={mat4("#1e1b22", 0.5, 0.7)} position={[0, 0.92, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.12, 0.025, 6, 14]} /></mesh>
			{lumiere > 0 && <pointLight position={[0, 0.4, 0.2]} color="#ffc27a" intensity={lumiere * f} distance={12} decay={2} />}
		</group>
	);
};
