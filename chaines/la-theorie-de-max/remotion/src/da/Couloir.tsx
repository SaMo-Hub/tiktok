// Couloir de lycée : casiers à gauche, grandes fenêtres à droite, panneau SORTIE au fond.
// x ∈ [-2.6, 2.6], z de +6 (vers la caméra) à -16 (fond), plafond à 3,2 m.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Piece} from './look';

const L = 22; // longueur
const ZC = -5; // centre du couloir en z

const texte = (lignes: {t: string; taille: number; couleur: string}[], fond: string, w = 512, h = 640) => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const g = c.getContext('2d')!;
	g.fillStyle = fond;
	g.fillRect(0, 0, w, h);
	let y = h * 0.18;
	for (const l of lignes) {
		g.fillStyle = l.couleur;
		g.font = `800 ${l.taille}px "Rethink Sans", sans-serif`;
		g.textAlign = 'center';
		g.fillText(l.t, w / 2, y);
		y += l.taille * 1.25;
	}
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};

const ciel = (haut: string, bas: string) => {
	const c = document.createElement('canvas');
	c.width = 4;
	c.height = 256;
	const g = c.getContext('2d')!;
	const d = g.createLinearGradient(0, 0, 0, 256);
	d.addColorStop(0, haut);
	d.addColorStop(1, bas);
	g.fillStyle = d;
	g.fillRect(0, 0, 4, 256);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};

const carrelage = (a: string, b: string) => {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g = c.getContext('2d')!;
	g.fillStyle = a;
	g.fillRect(0, 0, 128, 128);
	g.fillStyle = b;
	g.fillRect(0, 0, 64, 64);
	g.fillRect(64, 64, 64, 64);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(5, L);
	t.magFilter = THREE.NearestFilter;
	return t;
};

export type Palette = {
	murs: string;
	plinthe: string;
	sol: [string, string];
	plafond: string;
	casiers: [string, string];
	ciel: [string, string];
	neon: string;
};

export const Couloir: React.FC<{p: Palette}> = ({p}) => {
	const sol = useMemo(() => carrelage(p.sol[0], p.sol[1]), [p.sol]);
	const vitre = useMemo(() => ciel(p.ciel[0], p.ciel[1]), [p.ciel]);
	const affiche = useMemo(
		() =>
			texte(
				[
					{t: 'SOIRÉE', taille: 96, couleur: '#ffffff'},
					{t: 'DE NOËL', taille: 96, couleur: '#ffd34d'},
					{t: 'vendredi 19 h', taille: 54, couleur: '#ffffff'},
					{t: 'au foyer', taille: 54, couleur: '#ffffff'},
				],
				'#e2475f',
			),
		[],
	);
	const sortie = useMemo(() => texte([{t: 'SORTIE', taille: 150, couleur: '#ffffff'}], '#14a85a', 512, 200), []);

	const casiers: React.ReactNode[] = [];
	for (let i = 0; i < 40; i++) {
		const z = 5.7 - i * 0.52;
		if (z < -3.2 && z > -5.6) continue; // place du panneau d'affichage
		const coul = Math.floor(i / 5) % 2 ? p.casiers[0] : p.casiers[1];
		casiers.push(
			<group key={i} position={[-2.35, 0, z]}>
				<Piece color={coul} position={[0, 1.0, 0]} contour={false}>
					<boxGeometry args={[0.5, 1.9, 0.5]} />
				</Piece>
				{[1.62, 1.55, 1.48].map((y) => (
					<Piece key={y} color={'#' + new THREE.Color(coul).multiplyScalar(0.62).getHexString()} position={[0.255, y, 0]} contour={false} ombre={false}>
						<boxGeometry args={[0.01, 0.025, 0.3]} />
					</Piece>
				))}
				<Piece color="#d9d9d9" position={[0.27, 1.05, 0.17]} contour={false}>
					<boxGeometry args={[0.03, 0.14, 0.04]} />
				</Piece>
			</group>,
		);
	}

	const fenetres: React.ReactNode[] = [];
	for (let i = 0; i < 10; i++) {
		const z = 5.5 - i * 2.2;
		fenetres.push(
			<Piece key={i} color={p.murs} position={[2.55, 1.7, z]} contour={false}>
				<boxGeometry args={[0.3, 1.6, 0.35]} />
			</Piece>,
		);
	}

	return (
		<group>
			{/* sol et plafond */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, ZC]} receiveShadow>
				<planeGeometry args={[5.4, L]} />
				<meshStandardMaterial map={sol} roughness={0.55} />
			</mesh>
			<Piece color={p.plafond} position={[0, 3.25, ZC]} contour={false} mat>
				<boxGeometry args={[5.4, 0.1, L]} />
			</Piece>
			{[3, 0, -3, -6, -9, -12].map((z) => (
				<Piece key={z} color={p.neon} glow={1.05} position={[0, 3.19, z]} contour={false} ombre={false}>
					<boxGeometry args={[0.5, 0.03, 1.4]} />
				</Piece>
			))}
			{/* mur des casiers */}
			<Piece color={p.murs} position={[-2.7, 1.6, ZC]} contour={false} mat>
				<boxGeometry args={[0.1, 3.3, L]} />
			</Piece>
			{casiers}
			{/* panneau d'affichage en liège + affiche */}
			<Piece color="#b98a57" position={[-2.62, 1.5, -4.4]} contour={false}>
				<boxGeometry args={[0.06, 1.1, 2.0]} />
			</Piece>
			<mesh position={[-2.58, 1.5, -4.0]} rotation={[0, Math.PI / 2, 0]}>
				<planeGeometry args={[0.62, 0.78]} />
				<meshBasicMaterial map={affiche} toneMapped={false} />
			</mesh>
			{(
				[
					[-4.7, 1.7, '#fff2a8', 0.1],
					[-4.95, 1.35, '#a8e6ff', -0.08],
					[-4.55, 1.25, '#ffffff', 0.05],
				] as [number, number, string, number][]
			).map(([z, y, c, r], i) => (
				<Piece key={i} color={c} position={[-2.585, y, z]} rotation={[r, 0, 0]} contour={false} ombre={false}>
					<boxGeometry args={[0.01, 0.3, 0.24]} />
				</Piece>
			))}
			{/* mur des fenêtres : allège, linteau, trumeaux, vitres */}
			<Piece color={p.murs} position={[2.6, 0.45, ZC]} contour={false} mat>
				<boxGeometry args={[0.3, 0.9, L]} />
			</Piece>
			<Piece color={p.plinthe} position={[2.44, 0.92, ZC]} contour={false}>
				<boxGeometry args={[0.12, 0.05, L]} />
			</Piece>
			<Piece color={p.murs} position={[2.6, 2.85, ZC]} contour={false} mat>
				<boxGeometry args={[0.3, 0.7, L]} />
			</Piece>
			{fenetres}
			<mesh position={[2.75, 1.7, ZC]} rotation={[0, -Math.PI / 2, 0]}>
				<planeGeometry args={[L, 1.6]} />
				<meshBasicMaterial map={vitre} toneMapped={false} />
			</mesh>
			{/* fond : mur, double porte, panneau SORTIE */}
			<Piece color={p.murs} position={[0, 1.6, -15.9]} contour={false} mat>
				<boxGeometry args={[5.4, 3.3, 0.1]} />
			</Piece>
			{[-0.48, 0.48].map((x) => (
				<group key={x}>
					<Piece color={p.casiers[0]} position={[x, 1.05, -15.8]} contour={false}>
						<boxGeometry args={[0.9, 2.1, 0.08]} />
					</Piece>
					<mesh position={[x, 1.45, -15.75]}>
						<planeGeometry args={[0.5, 0.7]} />
						<meshBasicMaterial map={vitre} toneMapped={false} />
					</mesh>
				</group>
			))}
			<mesh position={[0, 2.5, -15.8]}>
				<planeGeometry args={[0.9, 0.35]} />
				<meshBasicMaterial map={sortie} toneMapped={false} />
			</mesh>
		</group>
	);
};
