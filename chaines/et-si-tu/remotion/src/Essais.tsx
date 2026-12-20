// Images fixes de deux scènes du pilote « gravité ×100 », pour valider la direction avant de fabriquer la vidéo.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso, usePret} from "./moteur/Perso";
import {Lumiere} from "./moteur/Habillage";
import {Arbre, Maison} from "./moteur/Ville";
import {Car, ChambreDuFond, College, Exterieur, MAISON_CHAMBRE} from "./moteur/Decors";
import {ENZO, PAPY, TOI} from "./moteur/Troupe";
import {Camera, Effets} from "./Fiche";

const Bus: React.FC = () => (<>
	<Lumiere ambiance="jour" cible={[0, 0, 0]} />
	<Camera pos={[-2, 4.6, 33]} vise={[-1.5, 5.6, 8]} fov={31} />
	<Exterieur>
		<College pos={[0, 0, -30]} />
		<Maison pos={[-36, 0, -18]} l={14} h={9.5} couleur="#f6d3c2" toit="#b9523a" porte="#3f8f5a" volets="#3f8f5a" />
		<Arbre pos={[-24, 0, -4]} s={1.7} /><Arbre pos={[27, 0, -6]} s={1.8} couleur="#4fae58" />
	</Exterieur>
	{/* le car, posé sur l'épaule comme un sac de sport */}
	<Car pos={[1.6, 4.6, 7.4]} rot={[0, 0, -3]} echelle={0.9} />
	<Perso nom="toi" {...TOI} pos={[0, 0, 9.4]} lacet={-32} t={0.4} yeux="blase" bouche="malin" a={{brasG: [164, 8], brasD: [-16, 4], jambeD: 22, jambeG: -22}} ampl={0.3} />
	<Perso nom="enzo" {...ENZO} pos={[-10.5, 0, 10]} lacet={74} t={0.9} yeux="choque" bouche="grand_o" a={{brasD: [0, 24], brasG: [0, 24]}} ampl={0.2} />
	<Effets />
</>);
const Chambre: React.FC = () => {
	const [x] = MAISON_CHAMBRE;
	return (<>
		<Lumiere ambiance="doree" cible={MAISON_CHAMBRE} />
		<pointLight position={[x, 9, 5]} intensity={160} color="#fff1dc" />
		<Camera pos={[x + 1.2, 5.0, 11.5]} vise={[x + 0.6, 4.0, -6]} fov={36} />
		<ChambreDuFond valeur={100} />
		<Perso nom="papy" {...PAPY} pos={[x - 4.0, 0, -7.7]} lacet={78} t={0.7} yeux="content" bouche="sourire" a={{brasG: [88, -4], brasD: [10, 6], cou: [0, -62, 0]}} ampl={0.2} />
		<Perso nom="toi" {...TOI} pos={[x + 6.2, 2.05, -4.9]} lacet={-62} t={0.2} yeux="neutre" bouche="ferme" assis a={{brasD: [20, 0], brasG: [20, 0]}} ampl={0.3} />
		<Effets />
	</>);
};
const Scene: React.FC<{f: number}> = ({f}) => {usePret(); return f === 0 ? <Bus /> : <Chambre />;};
export const Essais: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: "#000"}}>
			<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 34}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}>
				<Scene f={f} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
