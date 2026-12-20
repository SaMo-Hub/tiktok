// Les trois pistes de direction artistique, appliquées à une même scène.
// Un « look » décide des matériaux, du nombre de facettes, des contours et de la lumière.
import React, {createContext, useContext, useMemo} from 'react';
import * as THREE from 'three';

export type LookId = 'toon' | 'argile' | 'facettes';

type Look = {
	id: LookId;
	seg: number; // segments des sphères et cylindres
	contour: number; // épaisseur du contour (0 = aucun)
	flat: boolean; // ombrage à facettes
};

export const LOOKS: Record<LookId, Look> = {
	toon: {id: 'toon', seg: 40, contour: 0.017, flat: false},
	argile: {id: 'argile', seg: 48, contour: 0, flat: false},
	facettes: {id: 'facettes', seg: 7, contour: 0, flat: true},
};

const Ctx = createContext<Look>(LOOKS.toon);
export const LookProvider: React.FC<{id: LookId; children: React.ReactNode}> = ({id, children}) => (
	<Ctx.Provider value={LOOKS[id]}>{children}</Ctx.Provider>
);
export const useLook = () => useContext(Ctx);

// Dégradé à 3 tons pour l'ombrage toon (clair / mi-teinte / ombre).
let gradient: THREE.DataTexture | null = null;
const toonGradient = () => {
	if (gradient) return gradient;
	const d = new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
	gradient = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
	gradient.minFilter = THREE.NearestFilter;
	gradient.magFilter = THREE.NearestFilter;
	gradient.needsUpdate = true;
	return gradient;
};

// Grain de pâte à modeler : bruit doux, en relief et en rugosité.
let grain: THREE.CanvasTexture | null = null;
const argileGrain = () => {
	if (grain) return grain;
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const g = c.getContext('2d')!;
	let s = 7;
	const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
	g.fillStyle = '#808080';
	g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 2600; i++) {
		const v = Math.floor(100 + rnd() * 60);
		g.fillStyle = `rgba(${v},${v},${v},0.35)`;
		g.beginPath();
		g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 5, 0, Math.PI * 2);
		g.fill();
	}
	grain = new THREE.CanvasTexture(c);
	grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
	grain.repeat.set(3, 3);
	return grain;
};

// Matériau d'une pièce selon le look. `glow` = émissif (cœurs, néons, vitres).
export const Mat: React.FC<{
	color: string;
	glow?: number;
	opacity?: number;
	clip?: THREE.Plane[];
	mat?: boolean;
	map?: THREE.Texture;
}> = ({color, glow = 0, opacity = 1, clip, mat, map}) => {
	const look = useLook();
	const transparent = opacity < 1;
	const common = {
		color: map ? '#ffffff' : color,
		map,
		transparent,
		opacity,
		clippingPlanes: clip,
		emissive: glow ? color : '#000000',
		emissiveIntensity: glow,
	};
	if (look.id === 'toon') return <meshToonMaterial {...common} gradientMap={toonGradient()} />;
	if (look.id === 'argile')
		return (
			<meshStandardMaterial
				{...common}
				roughness={mat ? 1 : 0.82}
				bumpMap={glow ? undefined : argileGrain()}
				bumpScale={1.2}
			/>
		);
	return <meshStandardMaterial {...common} roughness={0.75} flatShading />;
};

// Contour toon : coque inversée gonflée le long des normales, d'épaisseur constante.
const contourCache = new Map<number, THREE.MeshBasicMaterial>();
const contourMat = (w: number) => {
	let m = contourCache.get(w);
	if (m) return m;
	m = new THREE.MeshBasicMaterial({color: '#241726', side: THREE.BackSide});
	m.onBeforeCompile = (sh) => {
		sh.vertexShader = sh.vertexShader.replace(
			'#include <begin_vertex>',
			`vec3 transformed = vec3(position) + normalize(normal) * ${w.toFixed(4)};`,
		);
	};
	contourCache.set(w, m);
	return m;
};

type V3 = [number, number, number];
export type PieceProps = {
	color: string;
	children: React.ReactNode; // la géométrie
	position?: V3;
	rotation?: V3;
	scale?: V3 | number;
	glow?: number;
	opacity?: number;
	contour?: boolean;
	clip?: THREE.Plane[];
	ombre?: boolean;
	mat?: boolean;
	map?: THREE.Texture;
};

// Une pièce de la scène : maillage + contour éventuel, avec le matériau du look.
export const Piece: React.FC<PieceProps> = ({
	color,
	children,
	position,
	rotation,
	scale,
	glow,
	opacity,
	contour = true,
	clip,
	ombre = true,
	mat,
	map,
}) => {
	const look = useLook();
	const sc = typeof scale === 'number' ? ([scale, scale, scale] as V3) : scale;
	const w = look.contour && contour ? look.contour / Math.max(0.2, Math.min(...(sc ?? [1, 1, 1]))) : 0;
	const cm = useMemo(() => (w ? contourMat(Math.round(w * 1000) / 1000) : null), [w]);
	return (
		<group position={position} rotation={rotation} scale={sc}>
			<mesh castShadow={ombre} receiveShadow>
				{children}
				<Mat color={color} glow={glow} opacity={opacity} clip={clip} mat={mat} map={map} />
			</mesh>
			{cm ? <mesh material={cm}>{children}</mesh> : null}
		</group>
	);
};
