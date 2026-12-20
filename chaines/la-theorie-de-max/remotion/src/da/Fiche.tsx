// Fiche des personnages : la distribution côte à côte, pour valider le style avant les scènes.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Bloom, EffectComposer} from '@react-three/postprocessing';
import * as THREE from 'three';
import {LookProvider} from './look';
import {Perso, PersoProps} from './Perso';
import {CHLOE, CLARA, HUGO, LENA, MAX, SAMI} from './distribution';
import {Camera, Rafraichir} from './Planche';
import {POLICE} from '../polices';

type V3 = [number, number, number];
const CAM = {pos: [0, 1.25, 7.4] as V3, cible: [0, 1.0, 0] as V3, fov: 30};

const LIGNE: {nom: string; role: string; p: PersoProps}[] = [
	{nom: 'Chloé', role: 'figurante', p: {...CHLOE, expression: 'neutre', rotY: 0.3}},
	{nom: 'Sami', role: 'le meilleur ami', p: {...SAMI, expression: 'joie', rotY: 0.25, brasD: 0.5, coudeD: -0.6}},
	{nom: 'Léna', role: 'la table de la cantine', p: {...LENA, expression: 'timide', rotY: 0.15, brasGx: -0.2, brasDx: -0.2, coudeG: -1.3, coudeD: -1.3, brasG: 0.12, brasD: 0.12}},
	{nom: 'Max', role: 'toi', p: {...MAX, expression: 'joie', rotY: -0.1, brasG: 0.35, brasD: 2.3, coudeD: -0.4}},
	{nom: 'Clara', role: 'la discrète du bus', p: {...CLARA, expression: 'reveur', rotY: -0.2}},
	{nom: 'Hugo', role: 'figurant', p: {...HUGO, expression: 'surpris', rotY: -0.3}},
];
const X = (i: number) => (i - (LIGNE.length - 1) / 2) * 1.05;

export const Fiche: React.FC = () => {
	const {width, height} = useVideoConfig();
	const [pret, setPret] = useState(false);
	useEffect(() => {
		const h = delayRender('polices');
		document.fonts.load(`800 60px "${POLICE}"`).then(() => {
			setPret(true);
			continueRender(h);
		});
	}, []);
	// position à l'écran de chaque prénom (sous les pieds)
	const cam = new THREE.PerspectiveCamera(CAM.fov, width / height, 0.1, 50);
	cam.position.set(...CAM.pos);
	cam.lookAt(...CAM.cible);
	cam.updateMatrixWorld();
	const ecran = (x: number) => {
		const v = new THREE.Vector3(x, -0.12, 0).project(cam);
		return {left: ((v.x + 1) / 2) * width, top: ((1 - v.y) / 2) * height};
	};
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#ffe9c7, #ffd7a8)'}}>
			{pret ? (
				<ThreeCanvas
					width={width}
					height={height}
					shadows="percentage"
					flat
					gl={{antialias: true, alpha: true}}
					onCreated={({gl}) => {
						gl.localClippingEnabled = true;
					}}
				>
					<Camera {...CAM} />
					<LookProvider id="toon">
						<hemisphereLight args={['#fff4e0', '#e8b98a', 0.9]} />
						<directionalLight color="#fff6ea" intensity={2.4} position={[4, 7, 6]} castShadow shadow-mapSize={[2048, 2048]} shadow-normalBias={0.03} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
						<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
							<circleGeometry args={[5, 64]} />
							<meshToonMaterial color="#f6c995" />
						</mesh>
						{LIGNE.map((l, i) => (
							<Perso key={l.nom} {...l.p} position={[X(i), 0, 0]} />
						))}
					</LookProvider>
					<EffectComposer multisampling={4}>
						<Bloom intensity={0.4} luminanceThreshold={0.9} mipmapBlur />
					</EffectComposer>
					<Rafraichir />
				</ThreeCanvas>
			) : null}
			{LIGNE.map((l, i) => {
				const p = ecran(X(i));
				return (
					<div key={l.nom} style={{position: 'absolute', left: p.left - 150, top: p.top, width: 300, textAlign: 'center', fontFamily: POLICE, color: '#241726'}}>
						<div style={{fontWeight: 800, fontSize: 44}}>{l.nom}</div>
						<div style={{fontWeight: 600, fontSize: 24, opacity: 0.7}}>{l.role}</div>
					</div>
				);
			})}
			<div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', fontFamily: POLICE, fontWeight: 800, fontSize: 56, color: '#241726'}}>
				La Théorie de Max — distribution
			</div>
		</AbsoluteFill>
	);
};
