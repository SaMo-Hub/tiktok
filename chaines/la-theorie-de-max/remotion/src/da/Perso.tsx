// Personnage de la chaîne (v2, 06/11/2026) : silhouette élancée d'environ 3,6 têtes,
// corps en pilule, bras et jambes fins, petits traits très expressifs, vêtements à motifs
// et accessoires qui rendent chacun reconnaissable. Unités ≈ mètres ; pieds en y = 0, regard vers +z.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Piece, useLook} from './look';

type V3 = [number, number, number];

export const Sph: React.FC<{r?: number}> = ({r = 1}) => {
	const {seg} = useLook();
	return <sphereGeometry args={[r, seg, Math.max(5, Math.round(seg * 0.75))]} />;
};
export const Cap: React.FC<{r: number; l: number}> = ({r, l}) => {
	const {seg} = useLook();
	return <capsuleGeometry args={[r, l, Math.max(2, Math.round(seg / 6)), seg]} />;
};
export const Cyl: React.FC<{r: number; r2?: number; h: number}> = ({r, r2, h}) => {
	const {seg} = useLook();
	return <cylinderGeometry args={[r2 ?? r, r, h, seg]} />;
};

export type Expression = 'neutre' | 'joie' | 'surpris' | 'timide' | 'reveur';
export type Coiffure = 'max' | 'boucles' | 'queue' | 'rase' | 'carre' | 'courts';
export type Motif = 'uni' | 'rayures' | 'etoiles' | 'fleurs' | 'pois' | 'bande';
export type Accessoire = 'casque' | 'lunettes' | 'casquette' | 'bandeau' | 'barrette';

export type PersoProps = {
	position?: V3;
	rotY?: number;
	peau: string;
	haut: string; // couleur du sweat / t-shirt
	motif?: Motif;
	motif2?: string; // couleur du motif
	bas: string;
	chaussures?: string;
	cheveux: string;
	coiffure: Coiffure;
	accessoires?: Accessoire[];
	acc?: string; // couleur des accessoires
	expression?: Expression;
	tete?: V3;
	brasG?: number; // écarté du corps (rad)
	brasD?: number;
	brasGx?: number; // vers l'avant (négatif) / l'arrière
	brasDx?: number;
	coudeG?: number; // pli du coude (négatif = avant-bras vers l'avant)
	coudeD?: number;
	capuche?: boolean;
	echelle?: number;
};

// Tête : ellipsoïde légèrement plus large que haute.
const A = 0.27;
const B = 0.25;
const C = 0.245;
const TY = 1.56; // centre de la tête
const PRUNE = '#241726';

// Point de la surface de la tête (x, y donnés), décalé de `off` le long de la normale, orienté vers l'extérieur.
const surf = (x: number, y: number, off = 0.004): {position: V3; rotation: V3} => {
	const z = C * Math.sqrt(Math.max(0.0001, 1 - (x * x) / (A * A) - (y * y) / (B * B)));
	const n = new THREE.Vector3(x / (A * A), y / (B * B), z / (C * C)).normalize();
	return {
		position: [x + n.x * off, y + n.y * off, z + n.z * off],
		rotation: [-Math.asin(n.y), Math.atan2(n.x, n.z), 0],
	};
};

// Motifs de vêtements (texture répétée sur le corps en pilule).
const motifs = new Map<string, THREE.CanvasTexture>();
const texMotif = (m: Motif, fond: string, c: string) => {
	const k = `${m}|${fond}|${c}`;
	const t0 = motifs.get(k);
	if (t0) return t0;
	const cv = document.createElement('canvas');
	cv.width = cv.height = 256;
	const g = cv.getContext('2d')!;
	g.fillStyle = fond;
	g.fillRect(0, 0, 256, 256);
	g.fillStyle = c;
	if (m === 'rayures') for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 26);
	if (m === 'bande') g.fillRect(0, 100, 256, 46);
	if (m === 'pois' || m === 'etoiles' || m === 'fleurs') {
		const pas = 64;
		for (let y = 0; y < 256; y += pas)
			for (let x = 0; x < 256; x += pas) {
				const cx = x + ((y / pas) % 2 ? pas / 2 : 0) + 16;
				const cy = y + 20;
				if (m === 'pois') {
					g.beginPath();
					g.arc(cx, cy, 9, 0, Math.PI * 2);
					g.fill();
				} else if (m === 'etoiles') {
					g.beginPath();
					for (let i = 0; i < 10; i++) {
						const r = i % 2 ? 6 : 15;
						const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
						g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
					}
					g.fill();
				} else {
					for (let i = 0; i < 5; i++) {
						const a = (i / 5) * Math.PI * 2;
						g.beginPath();
						g.arc(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 7, 0, Math.PI * 2);
						g.fill();
					}
					g.fillStyle = '#ffd34d';
					g.beginPath();
					g.arc(cx, cy, 6, 0, Math.PI * 2);
					g.fill();
					g.fillStyle = c;
				}
			}
	}
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(m === 'bande' || m === 'rayures' ? 1 : 4, m === 'bande' || m === 'rayures' ? 1 : 2);
	motifs.set(k, t);
	return t;
};

const Visage: React.FC<{e: Expression}> = ({e}) => {
	const {seg} = useLook();
	const sourcil = {neutre: 0.05, joie: 0.18, surpris: 0.1, timide: -0.3, reveur: 0.22}[e];
	const sy = e === 'surpris' ? 0.115 : 0.095;
	const yeux = (s: number) => {
		const o = surf(s * 0.088, e === 'timide' ? -0.012 : 0.005);
		if (e === 'joie')
			return (
				<Piece color={PRUNE} {...o} contour={false} ombre={false}>
					<torusGeometry args={[0.028, 0.009, 6, 16, Math.PI]} />
				</Piece>
			);
		const sc: V3 = e === 'surpris' ? [0.032, 0.044, 0.012] : e === 'reveur' ? [0.03, 0.016, 0.012] : [0.025, 0.036, 0.012];
		const h = surf(s * 0.088 - 0.009, (e === 'timide' ? -0.012 : 0.005) + 0.014, 0.016);
		return (
			<group>
				<Piece color={PRUNE} {...o} scale={sc} contour={false} ombre={false}>
					<Sph />
				</Piece>
				{e === 'reveur' ? null : (
					<Piece color="#ffffff" {...h} scale={0.009} contour={false} ombre={false} glow={0.5}>
						<Sph />
					</Piece>
				)}
			</group>
		);
	};
	const bouche = () => {
		const b = surf(0, e === 'surpris' ? -0.09 : -0.085, 0.006);
		if (e === 'joie')
			return (
				<group {...b}>
					<Piece color="#3b1424" contour={false} ombre={false}>
						<circleGeometry args={[0.062, seg, Math.PI, Math.PI]} />
					</Piece>
					<Piece color="#ff7a8f" position={[0, -0.034, 0.002]} scale={[1, 0.6, 1]} contour={false} ombre={false}>
						<circleGeometry args={[0.032, seg]} />
					</Piece>
				</group>
			);
		if (e === 'surpris')
			return (
				<Piece color="#3b1424" {...b} scale={[0.026, 0.036, 0.01]} contour={false} ombre={false}>
					<Sph />
				</Piece>
			);
		if (e === 'neutre')
			return (
				<Piece color={PRUNE} {...b} contour={false} ombre={false}>
					<boxGeometry args={[0.05, 0.011, 0.01]} />
				</Piece>
			);
		return (
			<group {...b}>
				<Piece color={PRUNE} rotation={[0, 0, Math.PI]} contour={false} ombre={false}>
					<torusGeometry args={[e === 'reveur' ? 0.042 : 0.03, 0.009, 6, 16, Math.PI]} />
				</Piece>
			</group>
		);
	};
	const rougeur = e === 'timide' ? 0.75 : e === 'reveur' ? 0.55 : 0;
	return (
		<group>
			{[-1, 1].map((s) => {
				const b = surf(s * 0.092, sy);
				return (
					<group key={s}>
						{yeux(s)}
						<Piece
							color={PRUNE}
							position={b.position}
							rotation={[b.rotation[0], b.rotation[1], s * sourcil]}
							contour={false}
							ombre={false}
						>
							<boxGeometry args={[0.07, 0.015, 0.012]} />
						</Piece>
						{rougeur ? (
							<Piece color="#ff7f9b" {...surf(s * 0.155, -0.05)} scale={[0.042, 0.022, 0.006]} contour={false} ombre={false} opacity={rougeur}>
								<Sph />
							</Piece>
						) : null}
					</group>
				);
			})}
			{bouche()}
		</group>
	);
};

// Calotte de cheveux : portion haute d'un ellipsoïde un peu plus grand que la tête.
const Calotte: React.FC<{c: string; inclin: number; couv: number; gonfle?: number}> = ({c, inclin, couv, gonfle = 1.07}) => {
	const {seg} = useLook();
	return (
		<Piece color={c} rotation={[inclin, 0, 0]} scale={[A * gonfle, B * gonfle, C * gonfle]}>
			<sphereGeometry args={[1, seg, Math.max(5, Math.round(seg * 0.75)), 0, Math.PI * 2, 0, couv]} />
		</Piece>
	);
};

type Meche = [number, number, number, number, number, number, number]; // x y z rx ry rz taille
const Cheveux: React.FC<{c: string; type: Coiffure}> = ({c, type}) => {
	const {seg} = useLook();
	const cone = (m: Meche, i: number) => (
		<Piece key={i} color={c} position={[m[0], m[1], m[2]]} rotation={[m[3], m[4], m[5]]} scale={m[6]}>
			<coneGeometry args={[0.07, 0.22, Math.max(4, Math.round(seg / 3))]} />
		</Piece>
	);
	if (type === 'max')
		// épis en éventail + grand épi qui retombe sur le front : la silhouette de Max
		return (
			<group>
				<Calotte c={c} inclin={-0.5} couv={1.32} />
				{(
					[
						[0.0, 0.25, 0.13, -0.85, 0, 0.05, 1.25],
						[-0.11, 0.24, 0.1, -0.6, 0, 0.55, 1.05],
						[0.12, 0.23, 0.1, -0.65, 0, -0.6, 1.05],
						[-0.05, 0.28, -0.04, -0.1, 0, 0.3, 1.15],
						[0.07, 0.28, -0.05, -0.05, 0, -0.35, 1.1],
						[-0.2, 0.17, 0.02, -0.2, 0, 1.05, 0.9],
						[0.21, 0.16, 0.0, -0.2, 0, -1.1, 0.9],
						[0.0, 0.22, -0.16, 0.6, 0, 0, 1.0],
					] as Meche[]
				).map(cone)}
			</group>
		);
	if (type === 'boucles') {
		// boucles serrées : grappe de petites sphères sur le haut et l'arrière du crâne
		const pts: V3[] = [];
		for (let i = 0; i < 26; i++) {
			const phi = Math.acos(1 - (i + 0.5) / 26 * 1.25);
			const th = i * 2.399;
			const x = Math.sin(phi) * Math.cos(th) * A * 1.05;
			const z = Math.sin(phi) * Math.sin(th) * C * 1.05;
			const y = Math.cos(phi) * B * 1.05;
			if (z > 0.13 && y < 0.17) continue; // dégage le visage
			pts.push([x, y, z]);
		}
		return (
			<group>
				<Calotte c={c} inclin={-0.35} couv={1.35} gonfle={1.04} />
				{pts.map((p, i) => (
					<Piece key={i} color={c} position={p} scale={0.075}>
						<Sph />
					</Piece>
				))}
			</group>
		);
	}
	if (type === 'rase') return <Calotte c={c} inclin={-0.3} couv={1.22} gonfle={1.02} />;
	if (type === 'courts')
		return (
			<group>
				<Calotte c={c} inclin={-0.4} couv={1.28} />
				{([[0.0, 0.2, 0.17, -1.1, 0, 0.3, 0.75], [0.08, 0.2, 0.16, -1.1, 0, -0.2, 0.7]] as Meche[]).map(cone)}
			</group>
		);
	if (type === 'carre')
		return (
			<group>
				<Calotte c={c} inclin={-0.15} couv={1.5} gonfle={1.1} />
				<Piece color={c} position={[0, -0.05, -0.11]} scale={[A * 1.14, B * 0.92, C * 0.82]}>
					<Sph />
				</Piece>
				{/* frange droite */}
				<Piece color={c} position={[0, 0.13, 0.17]} rotation={[-0.5, 0, 0]} scale={[0.22, 0.06, 0.08]}>
					<Sph />
				</Piece>
			</group>
		);
	// queue de cheval haute
	return (
		<group>
			<Calotte c={c} inclin={-0.2} couv={1.4} />
			<Piece color={c} position={[0, 0.2, -0.22]} scale={0.07}>
				<Sph />
			</Piece>
			<Piece color={c} position={[0, 0.04, -0.33]} rotation={[0.55, 0, 0]} scale={[0.085, 0.24, 0.085]}>
				<Sph />
			</Piece>
			<Piece color={c} position={[0, -0.16, -0.33]} rotation={[-0.2, 0, 0]} scale={[0.06, 0.12, 0.06]}>
				<Sph />
			</Piece>
		</group>
	);
};

const Accessoires: React.FC<{liste: Accessoire[]; c: string}> = ({liste, c}) => (
	<group>
		{liste.includes('lunettes') ? (
			<group>
				{[-1, 1].map((s) => (
					<Piece key={s} color={PRUNE} {...surf(s * 0.09, 0.008, 0.03)} contour={false}>
						<torusGeometry args={[0.052, 0.009, 8, 24]} />
					</Piece>
				))}
				<Piece color={PRUNE} {...surf(0, 0.02, 0.035)} contour={false}>
					<boxGeometry args={[0.05, 0.01, 0.01]} />
				</Piece>
			</group>
		) : null}
		{liste.includes('casquette') ? (
			<group rotation={[-0.18, 0, 0]}>
				<Calotte c={c} inclin={0} couv={1.2} gonfle={1.12} />
				<Piece color={c} position={[0, 0.15, 0.25]} rotation={[0.1, 0, 0]} scale={[0.19, 0.022, 0.15]}>
					<Sph />
				</Piece>
			</group>
		) : null}
		{liste.includes('bandeau') ? (
			<Piece color={c} position={[0, 0.1, -0.02]} rotation={[-0.45, 0, 0]} scale={[A * 1.09, 0.03, C * 1.09]}>
				<Cyl r={1} h={1} />
			</Piece>
		) : null}
		{liste.includes('barrette') ? (
			<Piece color={c} {...surf(0.17, 0.16, 0.03)} scale={[0.05, 0.016, 0.016]}>
				<Sph />
			</Piece>
		) : null}
	</group>
);

// Bras d'un seul tenant : épaule → coude → poignet sur une courbe lisse (pas de jointure visible).
const Bras: React.FC<{s: number; couleur: string; peau: string; ecart: number; avant: number; coude: number}> = ({
	s,
	couleur,
	peau,
	ecart,
	avant,
	coude,
}) => {
	const {seg} = useLook();
	const {geo, poignet} = useMemo(() => {
		const epaule = new THREE.Vector3(0, 0.02, 0);
		const pliCoude = new THREE.Vector3(0, -0.27, 0);
		const avantBras = new THREE.Vector3(0, -0.25, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -coude);
		const p = pliCoude.clone().add(avantBras);
		const courbe = new THREE.CatmullRomCurve3([epaule, pliCoude, p], false, 'centripetal');
		return {geo: new THREE.TubeGeometry(courbe, 24, 0.038, Math.max(6, Math.round(seg / 2)), false), poignet: p};
	}, [coude, seg]);
	return (
		<group position={[s * 0.175, 1.18, 0]} rotation={[avant, 0, s * ecart]}>
			<Piece color={couleur}>
				<primitive object={geo} attach="geometry" />
			</Piece>
			<Piece color={peau} position={[poignet.x, poignet.y - 0.025, poignet.z]} scale={0.055}>
				<Sph />
			</Piece>
		</group>
	);
};

export const Perso: React.FC<PersoProps> = ({
	position = [0, 0, 0],
	rotY = 0,
	peau,
	haut,
	motif = 'uni',
	motif2 = '#ffffff',
	bas,
	chaussures = '#f4f1ea',
	cheveux,
	coiffure,
	accessoires = [],
	acc = '#e5484d',
	expression = 'neutre',
	tete = [0, 0, 0],
	brasG = 0.22,
	brasD = 0.22,
	brasGx = 0,
	brasDx = 0,
	coudeG = -0.2,
	coudeD = -0.2,
	capuche = true,
	echelle = 1,
}) => {
	const tex = useMemo(() => (motif === 'uni' ? undefined : texMotif(motif, haut, motif2)), [motif, haut, motif2]);
	return (
		<group position={position} rotation={[0, rotY, 0]} scale={echelle}>
			{/* jambes fines et baskets */}
			{[-1, 1].map((s) => (
				<group key={s}>
					<Piece color={bas} position={[s * 0.075, 0.37, 0]}>
						<Cyl r={0.036} h={0.62} />
					</Piece>
					<Piece color={chaussures} position={[s * 0.08, 0.045, 0.035]} scale={[0.065, 0.048, 0.105]}>
						<Sph />
					</Piece>
				</group>
			))}
			{/* corps en pilule */}
			<Piece color={haut} map={tex} position={[0, 0.96, 0]} scale={[1, 1, 0.86]}>
				<Cap r={0.185} l={0.3} />
			</Piece>
			{capuche ? (
				<>
					<Piece color={haut} position={[0, 1.27, -0.07]} rotation={[Math.PI / 2 - 0.35, 0, 0]} scale={[1, 1, 0.8]}>
						<torusGeometry args={[0.11, 0.045, 10, 24]} />
					</Piece>
					{[-1, 1].map((s) => (
						<Piece key={s} color="#f4f1ea" position={[s * 0.05, 1.16, 0.158]} rotation={[0.12, 0, 0]} contour={false}>
							<Cap r={0.009} l={0.11} />
						</Piece>
					))}
				</>
			) : null}
			{/* cou */}
			<Piece color={peau} position={[0, 1.31, 0]} contour={false}>
				<Cyl r={0.04} h={0.12} />
			</Piece>
			{accessoires.includes('casque') ? (
				// casque audio autour du cou : la signature de Max
				<group position={[0, 1.25, 0.05]}>
					<Piece color={PRUNE} rotation={[Math.PI / 2 + 0.35, 0, 0]}>
						<torusGeometry args={[0.135, 0.018, 8, 28, Math.PI]} />
					</Piece>
					{[-1, 1].map((s) => (
						<group key={s} position={[s * 0.125, -0.02, 0.06]} rotation={[0.2, s * 0.5, Math.PI / 2]}>
							<Piece color="#f7f3ea">
								<Cyl r={0.068} h={0.05} />
							</Piece>
							<Piece color={acc} position={[0, s * -0.03, 0]} contour={false}>
								<Cyl r={0.05} h={0.014} />
							</Piece>
						</group>
					))}
				</group>
			) : null}
			{/* bras : un seul tube continu qui se courbe au coude, petites mains rondes */}
			{[-1, 1].map((s) => (
				<Bras
					key={s}
					s={s}
					couleur={haut}
					peau={peau}
					ecart={s < 0 ? brasG : brasD}
					avant={s < 0 ? brasGx : brasDx}
					coude={s < 0 ? coudeG : coudeD}
				/>
			))}
			{/* tête */}
			<group position={[0, TY, 0]} rotation={tete}>
				<Piece color={peau} scale={[A, B, C]}>
					<Sph />
				</Piece>
				<Visage e={expression} />
				<Cheveux c={cheveux} type={coiffure} />
				<Accessoires liste={accessoires} c={acc} />
			</group>
		</group>
	);
};
