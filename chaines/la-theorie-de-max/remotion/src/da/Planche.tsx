// Image de direction artistique : la même scène (couloir, Max, cœurs) dans un des trois looks.
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Bloom, DepthOfField, EffectComposer, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import {LookId, LookProvider} from './look';
import {Couloir, Palette} from './Couloir';
import {Perso} from './Perso';
import {Coeur} from './Coeur';
import {CHLOE, CLARA, HUGO, LENA, MAX, SAMI} from './distribution';
import {POLICE} from '../polices';

type V3 = [number, number, number];

const PALETTES: Record<LookId, Palette> = {
	toon: {
		murs: '#f3e6cf',
		plinthe: '#c9b28c',
		sol: ['#e9dcc3', '#dccdb0'],
		plafond: '#fbf6ec',
		casiers: ['#2fb3a6', '#3a7fd8'],
		ciel: ['#4fa8f5', '#a9dcff'],
		neon: '#fffbe8',
	},
	argile: {
		murs: '#ead9c0',
		plinthe: '#b99b78',
		sol: ['#d8c3a5', '#cdb595'],
		plafond: '#efe3d0',
		casiers: ['#6fb3a4', '#e0875f'],
		ciel: ['#ffd7a0', '#fff1d8'],
		neon: '#fff4dc',
	},
	facettes: {
		murs: '#c9b8e6',
		plinthe: '#8e7bb8',
		sol: ['#b6a4d9', '#a693cc'],
		plafond: '#d8cdef',
		casiers: ['#3fc1c9', '#5b6ee8'],
		ciel: ['#ff8f6b', '#ffd38a'],
		neon: '#fff0ff',
	},
};

export const Camera: React.FC<{pos: V3; cible: V3; fov: number}> = ({pos, cible, fov}) => {
	const {camera} = useThree();
	useLayoutEffect(() => {
		const c = camera as THREE.PerspectiveCamera;
		c.position.set(...pos);
		c.fov = fov;
		c.near = 0.1;
		c.far = 60;
		c.lookAt(...cible);
		c.updateProjectionMatrix();
	}, [camera, pos, cible, fov]);
	return null;
};

// Remotion ne redessine la toile qu'au changement d'image : on force un rendu une fois la scène montée.
export const Rafraichir: React.FC = () => {
	const {advance} = useThree();
	useEffect(() => {
		const h = delayRender('premier rendu 3D');
		requestAnimationFrame(() => {
			advance(performance.now());
			requestAnimationFrame(() => {
				advance(performance.now());
				continueRender(h);
			});
		});
	}, [advance]);
	return null;
};

const Lumieres: React.FC<{look: LookId}> = ({look}) => {
	const soleil = {toon: '#fff4dd', argile: '#ffd9a8', facettes: '#ff9d6b'}[look];
	const ciel = {toon: '#bfe3ff', argile: '#ffe9cf', facettes: '#8a7dff'}[look];
	const sol = {toon: '#e8d6b4', argile: '#c7a27c', facettes: '#5a3f8a'}[look];
	const force = {toon: 2.6, argile: 2.4, facettes: 3.0}[look];
	return (
		<>
			<hemisphereLight args={[ciel, sol, look === 'toon' ? 0.9 : 1.1]} />
			{/* lumière principale des personnages, sans ombre portée, depuis l'avant droit */}
			<directionalLight color="#fff6ea" intensity={look === 'toon' ? 1.8 : 1.0} position={[5, 6, 9]} />
			<directionalLight
				color={soleil}
				intensity={force}
				position={look === 'facettes' ? [9, 3.2, -1] : [8, 7, 1]}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-14}
				shadow-camera-right={14}
				shadow-camera-top={14}
				shadow-camera-bottom={-14}
				shadow-camera-near={0.5}
				shadow-camera-far={40}
				shadow-bias={-0.0004}
				shadow-normalBias={0.03}
				shadow-radius={look === 'argile' ? 8 : 2}
			>
				<object3D attach="target" position={[0, 0, -4]} />
			</directionalLight>
			{look === 'facettes' ? <directionalLight color="#4fd7ff" intensity={1.4} position={[-4, 2.5, -8]} /> : null}
			<pointLight color={look === 'argile' ? '#ffe2b8' : '#ffffff'} intensity={look === 'toon' ? 0 : 6} position={[0, 2.9, 2]} distance={8} />
		</>
	);
};

const Scene: React.FC<{look: LookId}> = ({look}) => (
	<LookProvider id={look}>
		<Lumieres look={look} />
		<Couloir p={PALETTES[look]} />
		{/* Max : il vient de voir les cœurs */}
		<Perso
			{...MAX}
			position={[0.55, 0, 1.6]}
			rotY={0.15}
			expression="surpris"
			tete={[0.06, -0.4, 0.08]}
			brasG={0.25}
			brasD={0.3}
			brasDx={-0.35}
			coudeD={-1.9}
			coudeG={-0.25}
		/>
		{/* Léna, contre les casiers : cœur plein */}
		<Perso {...LENA} position={[-1.55, 0, -1.3]} rotY={0.75} expression="timide" tete={[0.12, 0, 0.14]} brasGx={-0.2} brasDx={-0.2} coudeG={-1.3} coudeD={-1.3} brasG={0.12} brasD={0.12} />
		<Coeur position={[-1.55, 2.12, -1.3]} plein={1} taille={0.3} rotY={0.5} />
		{/* Sami : cœur à moitié */}
		<Perso {...SAMI} position={[1.5, 0, -3.4]} rotY={-0.45} expression="reveur" tete={[0, 0.1, -0.08]} />
		<Coeur position={[1.5, 2.12, -3.4]} plein={0.5} taille={0.28} rotY={-0.3} />
		{/* Chloé, au loin : rien */}
		<Perso {...CHLOE} position={[-0.5, 0, -6.6]} rotY={0.35} expression="neutre" />
		{/* Clara et Hugo qui discutent ; Clara a un tout petit cœur */}
		<Perso {...CLARA} position={[0.7, 0, -9.2]} rotY={0.9} expression="joie" />
		<Perso {...HUGO} position={[1.55, 0, -9.0]} rotY={-1.2} expression="joie" />
		<Coeur position={[0.7, 2.1, -9.2]} plein={0.3} taille={0.24} />
	</LookProvider>
);

// Flou de profondeur : aucun en toon (il mangerait les contours), fort en pâte à modeler (effet maquette).
const Effets: React.FC<{look: LookId; distance: number}> = ({look, distance}) => (
	<EffectComposer multisampling={4}>
		{look === 'toon' ? (
			<></>
		) : (
			<DepthOfField worldFocusDistance={distance} worldFocusRange={look === 'argile' ? 2.2 : 4} bokehScale={look === 'argile' ? 6 : 2.5} />
		)}
		<Bloom intensity={look === 'facettes' ? 1.1 : 0.8} luminanceThreshold={0.82} mipmapBlur />
		<Vignette offset={0.3} darkness={look === 'toon' ? 0.35 : 0.55} />
	</EffectComposer>
);

const NOMS: Record<LookId, string> = {
	toon: 'Piste A — Toon à contours',
	argile: 'Piste B — Pâte à modeler',
	facettes: 'Piste C — Facettes',
};

export const Planche: React.FC<{look: LookId}> = ({look}) => {
	const {width, height} = useVideoConfig();
	const vertical = height > width;
	const [pret, setPret] = useState(false);
	useEffect(() => {
		const h = delayRender('polices');
		document.fonts.load(`800 60px "${POLICE}"`).then(() => {
			setPret(true);
			continueRender(h);
		});
	}, []);
	const cam = vertical
		? {pos: [1.05, 1.85, 4.6] as V3, cible: [-0.25, 1.1, -1.5] as V3, fov: 60}
		: {pos: [1.7, 1.45, 5.2] as V3, cible: [-0.35, 1.25, -1.5] as V3, fov: 42};
	const u = vertical ? width / 1080 : height / 1080;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{pret ? (
				<ThreeCanvas
					width={width}
					height={height}
					shadows={look === 'argile' ? 'soft' : 'percentage'}
					flat={look === 'toon'}
					gl={{antialias: true}}
					onCreated={({gl}) => {
						gl.localClippingEnabled = true;
					}}
				>
					<Camera {...cam} />
					<Scene look={look} />
					<Effets look={look} distance={Math.hypot(cam.pos[0] - 0.55, cam.pos[1] - 1.3, cam.pos[2] - 1.6)} />
					<Rafraichir />
				</ThreeCanvas>
			) : null}
			{/* compteur du pouvoir */}
			<div
				style={{
					position: 'absolute',
					left: 48 * u,
					top: (vertical ? 170 : 44) * u,
					display: 'flex',
					alignItems: 'center',
					gap: 14 * u,
					padding: `${10 * u}px ${26 * u}px`,
					borderRadius: 999,
					background: 'rgba(29,21,48,0.55)',
					border: `${3 * u}px solid #ff6b9a`,
					boxShadow: `0 0 ${30 * u}px rgba(255,79,134,0.55)`,
					fontFamily: POLICE,
					fontWeight: 800,
					fontSize: 58 * u,
					color: '#fff',
				}}
			>
				<span style={{color: '#ff6b9a', fontSize: 52 * u}}>♥</span>3
			</div>
			{vertical ? (
				<div
					style={{
						position: 'absolute',
						left: 60,
						right: 60,
						top: height * 0.73,
						textAlign: 'center',
						fontFamily: POLICE,
						fontWeight: 800,
						fontSize: 84,
						lineHeight: 1.1,
						color: '#fff',
						WebkitTextStroke: '10px #1d1530',
						paintOrder: 'stroke fill',
					}}
				>
					Trois personnes ont <span style={{color: '#ff6b9a'}}>un crush</span> sur toi.
				</div>
			) : null}
			<div
				style={{
					position: 'absolute',
					right: 24 * u,
					bottom: 20 * u,
					fontFamily: POLICE,
					fontWeight: 700,
					fontSize: 26 * u,
					color: 'rgba(255,255,255,0.85)',
					background: 'rgba(0,0,0,0.45)',
					padding: `${6 * u}px ${14 * u}px`,
					borderRadius: 8 * u,
				}}
			>
				{NOMS[look]}
			</div>
		</AbsoluteFill>
	);
};
