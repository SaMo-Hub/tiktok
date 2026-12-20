// Objets propres à l'épisode a50 (« Doomsday » partie 1), en fichier à part : ObjetsDoomsdayP1.tsx et LieuxDoomsdayP1.tsx ne sont pas touchés.
import React from "react";
import {boite, cone, Point} from "./Archi4";
import {matUni} from "./Mat4";
import type {V3} from "./Decor4";

/** Peau de banane posée sur la tête (extraTete, repère de la tête, rayon ≈ 1) : quatre pétales jaunes qui retombent, bouts bruns, queue brune. */
export const PeauBanane: React.FC = () => (
	<group position={[0, 1.0, 0]} scale={1.2}>
		{[0, 1, 2, 3].map((i) => (
			<group key={i} rotation={[0, (i * Math.PI) / 2 + Math.PI / 4, 0]}>
				<group position={[0.12, 0, 0]} rotation={[0, 0, -0.55]}>
					<mesh position={[0.65, 0, 0]} castShadow><boxGeometry args={[1.3, 0.07, 0.5]} /><meshStandardMaterial color="#ffe03a" roughness={0.5} /></mesh>
					<mesh position={[1.34, 0, 0]}><boxGeometry args={[0.2, 0.08, 0.34]} /><meshStandardMaterial color="#4a2c0c" roughness={0.8} /></mesh>
				</group>
			</group>
		))}
		<mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.07, 0.11, 0.32, 8]} /><meshStandardMaterial color="#6a4a1c" roughness={0.8} /></mesh>
	</group>
);

/** Poubelle de rue lisible (acier clair, cerclage, couvercle ouvert) : posée sur celle du décor, un peu plus grosse. */
export const PoubelleRue: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<mesh position={[0, 1.1, 0]} castShadow receiveShadow><cylinderGeometry args={[0.92, 0.8, 2.3, 16]} /><meshStandardMaterial color="#8a9aa6" roughness={0.5} metalness={0.5} /></mesh>
		<mesh position={[0, 2.3, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.92, 0.07, 6, 20]} /><meshStandardMaterial color="#5a6670" roughness={0.5} metalness={0.5} /></mesh>
		{[0.5, 1.2, 1.9].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.93, 0.93, 0.07, 16]} /><meshStandardMaterial color="#5a6670" roughness={0.5} metalness={0.5} /></mesh>)}
		<mesh position={[1.2, 0.2, 0.7]} rotation={[0, 0, 1.4]}><cylinderGeometry args={[0.95, 0.95, 0.12, 16]} /><meshStandardMaterial color="#6a7680" roughness={0.5} metalness={0.5} /></mesh>
	</group>
);

/** Trône de Fatalis refait (retour du 20/12/2026 : « dossier en aplat vert ») : métal sombre à arêtes et nervures, creux noir, liseré vert lumineux sur les bords
 *  seulement. Même emplacement que le trône du décor (`trone` du décor passe à false). `p` = DDP1.ville.trone. */
export const TroneP1: React.FC<{p: V3; t?: number}> = ({p, t = 0}) => {
	const acier = matUni("#2c3036", 0.42, 0.55), acierClair = matUni("#3e444c", 0.4, 0.6), creux = matUni("#07090b", 0.9), vert = matUni("#46ff6a", 0.4, 0, 2.6), velours = matUni("#0d1511", 0.9);
	const pulse = 0.85 + 0.15 * Math.sin(t * 3);
	return (
		<group position={p}>
			{[0, 1, 2].map((i) => <mesh key={i} geometry={boite(7 - i * 1.2, 0.4, 6 - i * 1.2)} material={i === 1 ? acierClair : acier} position={[0, 0.2 + i * 0.4, -0.4 + i * 0.1]} castShadow receiveShadow />)}
			<mesh geometry={boite(7.04, 0.06, 0.06)} material={vert} position={[0, 0.42, 2.62]} />
			<mesh geometry={boite(3.6, 0.6, 3)} material={acier} position={[0, 1.5, -0.2]} castShadow receiveShadow />
			<mesh geometry={boite(3.2, 0.2, 2.6)} material={velours} position={[0, 1.85, -0.1]} />
			{/* dossier : cadre de métal, creux noir, nervures, liseré vert sur les bords seulement */}
			<mesh geometry={boite(4.4, 8, 0.8)} material={acier} position={[0, 5.0, -1.7]} castShadow receiveShadow />
			<mesh geometry={boite(3.3, 6.6, 0.2)} material={creux} position={[0, 4.8, -1.25]} />
			{[-1.2, -0.4, 0.4, 1.2].map((x) => <mesh key={x} geometry={boite(0.16, 6.2, 0.14)} material={acierClair} position={[x, 4.8, -1.1]} castShadow />)}
			{[-1, 1].map((s) => <group key={s}>
				<mesh geometry={boite(0.12, 7.6, 0.08)} material={vert} position={[s * 2.1, 5.0, -1.28]} scale={[1, pulse, 1]} />
				<mesh geometry={boite(0.6, 1.2, 2.8)} material={acier} position={[s * 2.0, 2.2, -0.1]} castShadow />
				<mesh geometry={boite(0.08, 0.06, 2.6)} material={vert} position={[s * 2.0, 2.82, -0.1]} />
				<mesh material={acierClair} position={[s * 2.0, 9.6, -1.7]} rotation={[0, 0, s * -0.21]} castShadow geometry={cone(0.6, 2.4, 4)} />
				<mesh material={vert} position={[s * 2.0, 8.7, -1.28]}><boxGeometry args={[0.1, 0.8, 0.08]} /></mesh>
			</group>)}
			<mesh geometry={boite(4.3, 0.12, 0.08)} material={vert} position={[0, 8.95, -1.28]} />
			<mesh geometry={boite(2.2, 0.12, 0.08)} material={vert} position={[0, 1.85, -1.1]} />
			<mesh material={vert} position={[0, 7.8, -1.2]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.55, 0.55, 0.08]} /></mesh>
			<Point p={[0, 1.4, 2.5]} c="#5aff6a" i={16 * pulse} portee={9} />
			{[-1, 1].map((s) => <Point key={s} p={[s * 3.6, 1.2, 1.4]} c="#46ff6a" i={14} portee={9} />)}
		</group>
	);
};
