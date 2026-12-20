// LIEUX DE LA MAISON (15/12/2026) — chambre du fond, couloir, salon, cave, et la grande maison vue de la rue.
// Chaque intérieur est une boîte ouverte côté caméra (pas de mur en +z, pas de plafond sauf la cave), posée loin des autres, avec son éclairage.
//   ChambreDuFond  origine x = 1000   (18 × 14, molette au-dessus du lit ; props valeur, age, trou)
//   Couloir        origine x = 1100   (10 × 24, porte de la chambre au bout ; prop ouverte)
//   Salon          origine x = 1200   (20 × 14, molette cachée derrière la télé ; props molette, valeur)
//   Cave           origine x = 1300   (18 × 12, plafond avec trou ; prop trou)
//   MaisonFamille  origine x = 1400   (façade vers +z, rue au premier plan ; prop panneau)
// Repère d'une pièce : sol à y = 0, centre en x = 0 et z = 0 (fond à z = −p/2). Le trou du plancher de la chambre et celui du plafond de la cave sont au même endroit (x −2,5 ; z 1,5).
import React from "react";
import * as THREE from "three";
import {useCurrentFrame} from "remotion";
import {useThree} from "@react-three/fiber";
import {mat} from "../../moteur/Perso";
import {Lampe, matT} from "../../moteur/Lieux";
import {Coussin, Etagere, Tapis} from "../../moteur/Habillage";
import {Velo} from "../Monde";
import {TOI2, LINA2, MAMAN2, PAPA2, PAPY2} from "../../plat/Troupe2D";
import {Acteur} from "../Scene";
import {ImageEssai, PlanEssai} from "../Essai";
import {
	B, C, CadrePhoto, Chat, Eclairage, Fenetre, Guirlande, Interrupteur, Livres, Lueur, Molette, Mug, Panier, Peluche, Plancher, Porte2, Pouf, Poster, Prise, R, S, SacADos, Salle,
	Sol, Tex, Toile, Trou, V3, Vase, affiche, alea, betonCave, pierres, rad, Baskets,
} from "./Outils";
import {
	Armoire, Berceau, Biblio, Bureau, Buffet, Canape, Carton, Casier, Chaise, Chaudiere, Commode, Console, Drap, Echelle, EtagereBocaux, Etabli, Fauteuil, Lampadaire, Lit, MeubleChaussures, MeubleTV, Miroir,
	Plante2, PorteManteau, Poutre, Seau, TableBasse, Tableau, Tuyau,
} from "./Mobilier";
import {MaisonFamille, PLANS_EXTERIEUR} from "./Exterieur";

export const CHAMBRE_FOND: V3 = [1000, 0, 0], COULOIR: V3 = [1100, 0, 0], SALON: V3 = [1200, 0, 0], CAVE: V3 = [1300, 0, 0], MAISON_FAMILLE: V3 = [1400, 0, 0];
/** Le trou : même endroit dans le plancher de la chambre et dans le plafond de la cave. */
export const TROU: Trou = {x: -2.5, z: 1.5, l: 3.4, p: 3.0};
export type Age = "bebe" | "enfant" | "ado";
const Pos: React.FC<{o: V3; children?: React.ReactNode}> = ({o, children}) => <group position={o}>{children}</group>;
const Horloge: React.FC<{p: V3; ry?: number; r?: number}> = ({p, ry = 0, r = 0.9}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<C p={[0, 0, 0.08]} r={r + 0.12} h={0.14} c="#6a4426" rot={[Math.PI / 2, 0, 0]} n={32} /><C p={[0, 0, 0.16]} r={r} h={0.06} c="#fffdf4" rot={[Math.PI / 2, 0, 0]} n={32} />
	{Array.from({length: 12}, (_, i) => <B key={i} p={[Math.sin(i * Math.PI / 6) * r * 0.82, Math.cos(i * Math.PI / 6) * r * 0.82, 0.2]} s={[0.07, i % 3 === 0 ? 0.2 : 0.1, 0.02]} c="#1c1b22" rot={[0, 0, -i * Math.PI / 6]} ombre={false} />)}
	<B p={[0, r * 0.24, 0.22]} s={[0.07, r * 0.5, 0.02]} c="#1c1b22" ombre={false} /><B p={[r * 0.22, -r * 0.05, 0.22]} s={[r * 0.46, 0.06, 0.02]} c="#1c1b22" rot={[0, 0, 0.5]} ombre={false} />
</group>);
const Chevet: React.FC<{p: V3; c?: string}> = ({p, c = "#c99b68"}) => (<group position={p} scale={[1, 0.6, 1]}>
	<R p={[0, 0.75, 0]} s={[1.5, 1.5, 1.3]} c={c} a={0.05} /><R p={[0, 1.52, 0]} s={[1.65, 0.1, 1.45]} c="#8a5a34" a={0.03} />
	<R p={[0, 1.1, 0.67]} s={[1.3, 0.5, 0.05]} c="#e0b27c" a={0.02} /><S p={[0, 1.1, 0.74]} r={0.07} c="#d9b44a" rug={0.3} /><R p={[0, 0.45, 0.67]} s={[1.3, 0.5, 0.05]} c="#e0b27c" a={0.02} /><S p={[0, 0.45, 0.74]} r={0.07} c="#d9b44a" rug={0.3} />
</group>);
/** Lampe de chevet à l'échelle du décor (la Lampe de Lieux.tsx est trop haute). */
const Lamp: React.FC<{p: V3}> = ({p}) => <group position={p} scale={0.6}><Lampe pos={[0, 0, 0]} allumee /></group>;
const TachePorte: React.FC<{p: V3; s: [number, number]; rot?: number}> = ({p, s, rot = 0}) => <Sol p={p} s={s} c="#fff4c0" op={0.2} rot={rot} />;

// ================================================================ 1. LA CHAMBRE DU FOND
const MURS_AGE: Record<Age, {fond: string; motif: string; style: "pois" | "etoiles" | "rayures"}> = {
	bebe: {fond: "#ffe08a", motif: "#ffffff", style: "pois"}, enfant: {fond: "#8fd3f4", motif: "#ffffff", style: "etoiles"}, ado: {fond: "#6aa8e0", motif: "#a9d0f4", style: "rayures"}};
/** La chambre du héros. `valeur` (1 à 200) tourne la molette au-dessus du lit ; `age` change le mobilier ; `trou` perce le plancher. */
export const ChambreDuFond: React.FC<{valeur?: number; age?: Age; trou?: boolean}> = ({valeur = 1, age = "ado", trou = false}) => {
	const m = MURS_AGE[age];
	return (<Pos o={CHAMBRE_FOND}>
		<Eclairage cible={[0, 2, 0]} zone={16} />
		<Salle l={18} p={14} fond={m.fond} motif={m.motif} style={m.style} plinthe="#fbf7ee" lambris={age === "ado" ? "#f4f1ea" : undefined} lambrisH={1.5}>
			{age === "ado" ? (<>
				<Poster p={[-1.9, 3.7, -6.96]} k="fusee" l={1.8} hh={2.4} /><Poster p={[-8.94, 3.6, 2.4]} ry={90} k="groupe" l={2.0} hh={2.7} /><Poster p={[-8.94, 3.5, 5.0]} ry={90} k="planete" l={1.7} hh={2.3} />
				<Poster p={[8.94, 3.6, -4.4]} ry={-90} k="montagne" l={1.8} hh={2.4} /><Poster p={[5.0, 4.0, -6.96]} k="robot" l={1.2} hh={1.6} />
				<Guirlande a={[-8.88, 5.1, -6]} b={[-8.88, 5.1, 6.2]} n={15} creux={0.5} />
				{/* panneau de liège : photos, mots, punaises */}
				<group position={[-8.93, 3.4, -0.4]} rotation={[0, rad(90), 0]}><R p={[0, 0, 0.05]} s={[3.0, 2.1, 0.1]} c="#c99b68" a={0.04} /><B p={[0, 0, 0.1]} s={[2.8, 1.9, 0.03]} c="#d9a878" ombre={false} />
					{[[-0.8, 0.4, "#ffd23a"], [0.2, 0.5, "#ff8fb1"], [0.9, 0.1, "#7fd0ff"], [-0.3, -0.4, "#ffffff"], [0.7, -0.5, "#7bd24a"]].map(([x, y, c], i) => <B key={i} p={[x as number, y as number, 0.13]} s={[0.55, 0.5, 0.02]} c={c as string} rot={[0, 0, (i - 2) * 0.12]} ombre={false} />)}
					<CadrePhoto p={[-0.9, -0.35, 0.1]} i={3} l={0.7} hh={0.55} bois="#ffffff" /><S p={[-0.8, 0.7, 0.16]} r={0.05} c="#e8343a" /></group>
				<Fenetre p={[-5.2, 3.9, -7]} l={3.2} hh={3.2} rideau="#ffd23a" cle="chambre" />
				<TachePorte p={[-7.0, 0.03, -1.8]} s={[2.6, 4.6]} rot={0.3} />
				<Bureau p={[-5.2, 0, -6.0]} genre="ado" /><Chaise p={[-4.8, 0, -3.8]} ry={155} c="#e8343a" />
				<R p={[-4.5, 1.05, -3.2]} s={[1.1, 0.3, 0.9]} c="#ff8a1f" a={0.18} rot={[0, 0.2, 0.05]} r={0.95} />
				<Lit p={[1.5, 0, -5.2]} c="#3f6fd0" tete={1.5} peluche /><Chevet p={[-0.9, 0, -6.2]} /><Chevet p={[3.9, 0, -6.2]} />
				<Lamp p={[-0.9, 0.93, -6.2]} /><group position={[3.9, 0.93, -6.2]} scale={0.7}><R p={[0, 0.35, 0]} s={[0.95, 0.7, 0.5]} c="#2a2a30" a={0.14} /><Tex p={[0, 0.38, 0.27]} l={0.8} h={0.4} tex={affiche(["6:42"], "#1c1b22", "#ff4a4a", 400, 200, false)} cle="reveil-chambre" emis={0.9} /><Mug p={[0.8, 0, 0.1]} c="#ffd23a" /></group>
				<Armoire p={[-8.0, 0, -4.5]} ry={90} c="#b9783e" />
				<SacADos p={[-6.6, 0.2, -1.6]} rot={-30} c="#e8343a" couche /><Baskets p={[-0.2, 0, -2.2]} rot={30} />
				<Pouf p={[-7.5, 0, 4.3]} c="#ff8a1f" s={0.9} /><Plante2 p={[-8.0, 0, 6.0]} s={0.8} pot="#7b61e8" />
				<Porte2 p={[8.94, 0, -1.2]} ry={-90} c="#f4f1ea" /><Interrupteur p={[8.96, 2.2, 0.5]} ry={-90} n={2} /><Prise p={[8.96, 0.9, 1.0]} ry={-90} /><Prise p={[-8.96, 0.9, -0.5]} ry={90} />
				<Commode p={[8.1, 0, 4.3]} ry={-90} /><Miroir p={[8.94, 4.0, 4.3]} ry={-90} r={1.05} />
				<group position={[8.1, 1.52, 4.3]}><Vase p={[0, 0, -1.2]} c="#ff8fb1" s={0.8} /><Livres p={[0, 0, 0.3]} n={3} k={5} rot={90} /><CadrePhoto p={[0.4, 0.4, 1.3]} ry={-90} i={5} l={0.8} hh={0.65} /><Peluche p={[0, 0.34, 1.2]} s={0.55} c="#ff8fb1" /></group>
				<Biblio p={[7.2, 0, -6.35]} l={3.6} hh={4} k={2} />
				<Panier p={[8.0, 0, -3.8]} />
				<Tapis pos={[3.8, 0, 0.4]} l={6.5} p={5} couleur="#e8473c" bord="#ffe9c4" /><Tapis pos={[-5.2, 0, -3.0]} l={4} p={4} couleur="#ffd23a" bord="#ffffff" rond />
				<Livres p={[6.2, 0.03, 1.8]} n={4} k={8} rot={20} />
				<group position={[-1.0, 0, 3.2]}><C p={[0, 5.2, 0]} r={0.015} h={0.9} c="#ffffff" n={4} /><S p={[0, 4.7, 0]} r={0.42} c="#fffdf0" s={[1, 1.1, 1]} e={0.55} ombre={false} /></group>
				<pointLight color="#ffd9a0" intensity={9} distance={18} decay={1.6} position={[-1.0, 3.9, 3.2]} />
			</>) : age === "enfant" ? (<>
				<Poster p={[-1.9, 3.7, -6.96]} k="dino" l={1.8} hh={2.4} /><Poster p={[8.94, 3.6, -4.2]} ry={-90} k="carte" l={1.8} hh={2.4} /><Poster p={[-8.94, 3.6, 3.0]} ry={90} k="planete" l={1.7} hh={2.3} />
				<Guirlande a={[-8.88, 5.0, -6]} b={[-8.88, 5.0, 6.2]} n={14} creux={0.5} />
				<Fenetre p={[-5.2, 3.9, -7]} l={3.2} hh={3.2} rideau="#ff5d6c" cle="chambre-enfant" />
				<TachePorte p={[-7.0, 0.03, -1.8]} s={[2.6, 4.6]} rot={0.3} />
				<Bureau p={[-5.2, 0, -6.0]} genre="enfant" c="#ffd23a" /><Chaise p={[-4.8, 0, -3.9]} ry={160} c="#4fb3ff" />
				<Lit p={[1.5, 0, -5.2]} w={1.8} L={3.4} c="#e8343a" tete={1.5} peluche bois="#4fb3ff" /><Chevet p={[3.6, 0, -6.2]} c="#7fd0ff" /><Lamp p={[3.6, 0.93, -6.2]} />
				<Armoire p={[-8.0, 0, -4.5]} ry={90} c="#ffd23a" w={3.6} miroir={false} />
				<Etagere pos={[7.2, 0, -6.3]} l={4.2} h={3.8} bois="#e0b27c" jouets />
				{/* coffre à jouets débordant, cubes, train, ballon, toise */}
				<group position={[6.0, 0, -2.2]} rotation={[0, rad(-20), 0]} scale={0.7}><R p={[0, 0.9, 0]} s={[3.0, 1.8, 1.7]} c="#ff5d6c" a={0.1} /><R p={[0, 1.85, -0.9]} s={[3.1, 0.14, 0.7]} c="#d93a50" a={0.05} rot={[-0.9, 0, 0]} />
					<Peluche p={[-0.6, 1.7, 0]} c="#7bd24a" s={0.9} /><S p={[0.7, 1.9, 0.1]} r={0.5} c="#4fb3ff" /><R p={[0.1, 1.95, 0.4]} s={[0.55, 0.55, 0.55]} c="#ffd23a" a={0.05} rot={[0.3, 0.5, 0]} /></group>
				{[[2.3, 2.2, "#e8343a"], [3.0, 2.6, "#ffd23a"], [2.6, 3.0, "#4fb3ff"], [5.0, 2.3, "#7bd24a"], [-0.5, 1.8, "#ff8fb1"]].map(([x, z, c], i) => <R key={i} p={[x as number, 0.2, z as number]} s={[0.4, 0.4, 0.4]} c={c as string} a={0.05} rot={[0, i * 0.7, 0]} />)}
				<group position={[2.0, 0.1, 3.2]}>{[0, 1, 2].map((i) => <group key={i} position={[i * 0.95, 0, 0]}><R p={[0, 0.25, 0]} s={[0.85, 0.5, 0.5]} c={["#e8343a", "#4fb3ff", "#ffd23a"][i]} a={0.08} />{[-0.25, 0.25].map((x) => <C key={x} p={[x, 0.05, 0.28]} r={0.14} h={0.1} c="#1c1b22" rot={[Math.PI / 2, 0, 0]} n={10} />)}</group>)}</group>
				<S p={[-0.4, 0.5, 1.2]} r={0.5} c="#ff5d6c" />
				<group position={[8.93, 3.0, -1.3]} rotation={[0, rad(-90), 0]}><R p={[0, 0, 0.03]} s={[0.9, 5.4, 0.06]} c="#fff6dc" a={0.02} />{Array.from({length: 11}, (_, i) => <B key={i} p={[i % 2 ? 0.1 : 0.2, -2.55 + i * 0.5, 0.08]} s={[i % 2 ? 0.3 : 0.5, 0.05, 0.02]} c="#e8343a" ombre={false} />)}<B p={[0, -0.6, 0.1]} s={[0.8, 0.05, 0.02]} c="#4fb3ff" ombre={false} /></group>
				<Porte2 p={[8.94, 0, 1.6]} ry={-90} c="#4fb3ff" /><Interrupteur p={[8.96, 2.2, 3.2]} ry={-90} /><Prise p={[8.96, 0.9, 3.6]} ry={-90} />
				<Commode p={[8.1, 0, 5.0]} ry={-90} l={3.0} c="#ffd23a" />
				<Tapis pos={[3.2, 0, 0.8]} l={6.4} p={6.4} couleur="#4fb3ff" bord="#ffffff" rond /><Tapis pos={[-5.0, 0, -3.0]} l={3.4} p={3.4} couleur="#ff8fb1" bord="#ffffff" rond />
				<Pouf p={[-7.4, 0, 3.4]} c="#7bd24a" s={0.9} /><Plante2 p={[-8.0, 0, 6.0]} s={0.7} pot="#ff8a1f" />
				<SacADos p={[-6.4, 0.2, -1.6]} rot={-20} c="#4fb3ff" couche /><Baskets p={[0.3, 0, -2.2]} rot={30} c="#4fb3ff" />
				<pointLight color="#ffd9a0" intensity={24} distance={22} decay={1.6} position={[-2, 4.4, 2]} />
			</>) : (<>
				<Poster p={[-1.9, 3.7, -6.96]} k="planete" l={1.8} hh={2.4} />
				<Tex p={[4.8, 4.0, -6.96]} l={4.2} h={1.2} tex={affiche(["BIENVENUE", "PETIT BOUT"], "#fff6dc", "#e8743a", 800, 240)} cle="bienvenue-bebe" />
				<Fenetre p={[-5.2, 3.9, -7]} l={3.2} hh={3.2} rideau="#ffffff" cle="chambre-bebe" />
				<TachePorte p={[-7.0, 0.03, -1.8]} s={[2.6, 4.6]} rot={0.3} />
				<Commode p={[-5.2, 0, -6.1]} c="#fff2c8" /><group position={[-5.2, 1.5, -6.1]}><Peluche p={[-0.9, 0, 0]} c="#ffd23a" s={0.8} /><Vase p={[1.0, 0, 0]} c="#ff8fb1" s={0.8} /><Livres p={[0.2, 0, 0.2]} n={3} k={4} rot={10} /></group>
				<Berceau p={[1.5, 0, -5.0]} />
				<Commode p={[6.9, 0, -6.1]} c="#fff2c8" /><group position={[6.9, 1.5, -6.1]} scale={0.8}><R p={[0, 0.12, 0.1]} s={[2.6, 0.24, 1.2]} c="#9fd8ff" a={0.1} /><R p={[-1.0, 0.45, -0.3]} s={[0.5, 0.6, 0.4]} c="#ffffff" a={0.1} /><C p={[0.9, 0.4, -0.3]} r={0.2} h={0.6} c="#ff8fb1" n={10} /></group>
				<Fauteuil p={[-1.3, 0, -1.2]} ry={35} c="#fff2c8" />
				<Tapis pos={[3.2, 0, 0.8]} l={6.2} p={6.2} couleur="#ffd9e8" bord="#ffffff" rond />
				<group position={[3.2, 0, 1.2]}><mesh position={[0, 1.3, 0]} material={mat("#ffd23a", 0.5)} castShadow><torusGeometry args={[1.1, 0.07, 8, 24, Math.PI]} /></mesh>{[-0.6, 0, 0.6].map((x, i) => <S key={x} p={[x, 0.7 + 0.3 * (i % 2), 0]} r={0.2} c={["#ff5d8f", "#4fb3ff", "#7bd24a"][i]} />)}</group>
				<Peluche p={[2.0, 0.03, 3.4]} c="#c8855a" s={0.6} /><Peluche p={[4.6, 0.03, 2.4]} c="#ff8fb1" rot={30} s={0.5} /><Peluche p={[3.9, 0.03, 3.6]} c="#7fd0ff" rot={-20} s={0.45} />
				<Armoire p={[-8.0, 0, -4.5]} ry={90} c="#fff2c8" w={3.6} miroir={false} />
				<Porte2 p={[8.94, 0, -1.2]} ry={-90} c="#f4f1ea" /><Interrupteur p={[8.96, 2.2, 0.5]} ry={-90} /><Prise p={[8.96, 0.9, 1.0]} ry={-90} />
				<Poster p={[8.94, 3.6, 3.2]} ry={-90} k="carte" l={1.6} hh={2.2} />
				<Plante2 p={[8.0, 0, 5.8]} s={0.9} pot="#7fd0ff" />
				<pointLight color="#ffe3b0" intensity={24} distance={22} decay={1.6} position={[-2, 4.4, 2]} />
			</>)}
			<Molette p={[1.5, 4.05, -7]} valeur={valeur} r={0.95} />
		</Salle>
		<Plancher l={18} p={14} trou={trou ? TROU : undefined} marque={trou ? undefined : TROU} rustine={{x: 5.6, z: 4.4, l: 3.0, p: 1.5}} graine={3} />
	</Pos>);
};

// ================================================================ 2. LE COULOIR
const Alcove: React.FC<{valeur?: number}> = ({valeur = 30}) => (<group>
	<B p={[0, -0.15, -15.5]} s={[14, 0.3, 7]} c="#c8935c" r={0.8} /><B p={[0, 2.8, -19]} s={[14, 5.6, 0.2]} c="#6aa8e0" r={0.95} ombre={false} />
	<B p={[-7, 2.8, -15.5]} s={[0.2, 5.6, 7]} c="#6aa8e0" r={0.95} ombre={false} /><B p={[7, 2.8, -15.5]} s={[0.2, 5.6, 7]} c="#6aa8e0" r={0.95} ombre={false} />
	<Lit p={[0, 0, -17.05]} c="#3f6fd0" tete={1.9} /><Molette p={[0, 4.05, -18.9]} valeur={valeur} r={0.95} />
	<Fenetre p={[-4.6, 3.6, -18.88]} l={3.0} hh={2.8} rideau="#ffd23a" cle="alcove" /><B p={[-3.6, 0.75, -17.6]} s={[1.5, 1.5, 1.3]} c="#c99b68" />
	<Tapis pos={[0, 0, -14.8]} l={5.5} p={3.5} couleur="#e8473c" bord="#ffe9c4" />
	<pointLight color="#ffe3b0" intensity={90} distance={26} decay={1.5} position={[0, 4.2, -15]} />
</group>);
/** Le couloir de l'étage : la porte de la chambre du fond au bout (z = −12), portes de Lina, de la salle de bains et des parents, cadres, console, tapis, appliques. */
export const Couloir: React.FC<{ouverte?: boolean; valeur?: number}> = ({ouverte = false, valeur = 30}) => (<Pos o={COULOIR}>
	<Eclairage cible={[0, 2, 0]} zone={17} dir={[-10, 20, 24]} hemi={1.35} force={1.9} />
	<Salle l={10} p={24} fond="#f7dd9a" motif="#f0b85a" style="rayures" lambris="#fdf6e6" lambrisH={1.9} ouverture={{x: 0, l: 1.9, h: 4.0}}>
		{/* le fond : la porte (ou la chambre qu'on devine derrière) */}
		<Porte2 p={[0, 0, -11.9]} c="#3f8fe0" plaque={["NE PAS", "DÉRANGER"]} plaqueFond="#ffd23a" ouverte={ouverte ? 105 : 0} />
		<Alcove valeur={valeur} />
		<Tex p={[1.7, 2.7, -11.94]} l={0.9} h={0.7} tex={affiche(["★ ★", "ZONE", "PRIVÉE"], "#ff5d8f", "#ffffff", 300, 240)} cle="zone-privee" />
		<Porte2 p={[-4.94, 0, -6]} ry={90} c="#e86aa0" plaque={["LINA", "♥"]} plaqueFond="#fff6dc" /><Porte2 p={[-4.94, 0, 1]} ry={90} c="#bfe8f4" plaque={["BAIN"]} plaqueFond="#ffffff" />
		<Porte2 p={[4.94, 0, -6]} ry={-90} c="#3f8f5a" plaque={["PARENTS"]} plaqueFond="#fff6dc" /><Porte2 p={[4.94, 0, -9.6]} ry={-90} c="#c99b68" lg={1.6} />
		<Fenetre p={[4.9, 3.6, 1.8]} ry={-90} l={3.0} hh={3.0} rideau="#e8743a" cle="couloir" />
		<R p={[4.7, 0.9, 1.8]} s={[0.3, 1.5, 3.4]} c="#ffffff" a={0.05} />{Array.from({length: 9}, (_, i) => <B key={i} p={[4.52, 0.9, 0.4 + i * 0.35]} s={[0.04, 1.3, 0.05]} c="#e0e0e8" ombre={false} />)}
		<TachePorte p={[2.6, 0.03, 2.2]} s={[2.6, 4.0]} rot={0.25} />
		{/* cadres de famille : une vraie galerie */}
		{[[-4.9, 3.4, 8.6, 1.5, 1.2, 0], [-4.9, 4.2, 7.0, 1.0, 1.3, 1], [-4.9, 3.5, 5.6, 1.1, 0.9, 2], [-4.9, 4.4, 10.2, 1.2, 0.9, 3], [-4.9, 3.5, 3.8, 1.4, 1.1, 4], [-4.9, 3.6, -3.0, 1.5, 1.2, 5], [-4.9, 3.6, -9.4, 1.2, 1.5, 6], [-4.9, 3.2, 11.2, 0.9, 0.9, 7]].map(([x, y, z, l, hh, i], k) =>
			<CadrePhoto key={k} p={[x as number, y as number, z as number]} ry={90} i={i as number} l={l as number} hh={hh as number} bois={["#6a4426", "#d9b44a", "#ffffff", "#2a2a30"][k % 4]} />)}
		{[[4.9, 3.6, -3.4, 1.4, 1.1, 8], [4.9, 3.6, 4.6, 1.5, 1.2, 9], [4.9, 4.4, 5.4, 0.9, 1.1, 10], [4.9, 3.5, -9.9, 1.2, 1.0, 11], [4.9, 3.8, 10.5, 1.3, 1.0, 12]].map(([x, y, z, l, hh, i], k) =>
			<CadrePhoto key={k} p={[x as number, y as number, z as number]} ry={-90} i={i as number} l={l as number} hh={hh as number} bois={["#d9b44a", "#6a4426", "#ffffff"][k % 3]} />)}
		<Horloge p={[4.92, 4.6, -1.6]} ry={-90} r={0.8} />
		{/* appliques */}
		{[-1, 1].map((k) => <group key={k} position={[k * 4.8, 4.0, -3.4]} rotation={[0, rad(-k * 90), 0]}><R p={[0, 0, 0.08]} s={[0.5, 0.7, 0.14]} c="#d9b44a" a={0.05} r={0.3} /><C p={[0, 0.25, 0.4]} r={0.2} rb={0.38} h={0.6} c="#fff6c8" e={0.7} n={12} /><Lueur p={[0, 0.1, 0.4]} r={0.16} c="#fff6c8" e={2} /></group>)}
		<pointLight color="#ffd9a0" intensity={26} distance={16} decay={1.5} position={[-4.2, 3.8, -3.4]} /><pointLight color="#ffd9a0" intensity={26} distance={16} decay={1.5} position={[4.2, 3.8, -3.4]} />
		<Interrupteur p={[-4.96, 2.2, -4.5]} ry={90} n={2} /><Interrupteur p={[4.96, 2.2, -4.5]} ry={-90} /><Interrupteur p={[-4.96, 2.2, -0.4]} ry={90} /><Prise p={[-4.96, 0.9, -2.6]} ry={90} /><Prise p={[4.96, 0.9, 6.2]} ry={-90} />
		{/* console d'entrée : miroir, lampe, vase, clés, courrier */}
		<Console p={[4.3, 0, 8.0]} ry={-90} l={3.2} /><Miroir p={[4.94, 3.7, 8.0]} ry={-90} r={1.05} />
		<group position={[4.3, 1.27, 8.0]}><Lamp p={[0, 0, 1.1]} /><Vase p={[0, 0, -0.2]} c="#ff8fb1" s={0.85} /><C p={[0, 0.1, -1.1]} r={0.4} rb={0.28} h={0.2} c="#d9b44a" n={12} rug={0.3} /><Livres p={[0, 0, 0.7]} n={2} k={9} rot={90} /></group>
		{/* tapis de couloir : bandes, bordures et franges */}
		<R p={[0, 0.03, -0.5]} s={[3.0, 0.06, 22]} c="#e8343a" a={0.02} r={0.95} ombre={false} />{[-1, 1].map((k) => <B key={k} p={[k * 1.15, 0.065, -0.5]} s={[0.22, 0.02, 22]} c="#ffe9c4" ombre={false} />)}
		{[-1, 1].map((k) => <B key={k} p={[0, 0.065, -0.5 + k * 10.6]} s={[3.0, 0.02, 0.2]} c="#ffe9c4" ombre={false} />)}
		{Array.from({length: 16}, (_, i) => <B key={i} p={[-1.4 + i * 0.187, 0.03, 10.7]} s={[0.04, 0.03, 0.4]} c="#ffe9c4" ombre={false} />)}
		<PorteManteau p={[-4.94, 0, 8.6]} ry={90} /><MeubleChaussures p={[-4.4, 0, 4.0]} ry={90} />
		<Plante2 p={[-3.9, 0, -10.8]} s={1.0} /><Plante2 p={[3.9, 0, -10.8]} s={0.9} pot="#2fb7a6" />
		<Peluche p={[-3.6, 0.03, -4.6]} c="#ffffff" s={0.8} rot={30} /><Baskets p={[3.7, 0, -4.6]} rot={-20} c="#3f6fd0" />
		<Lampadaire p={[3.9, 0, -0.5]} />
		<group position={[0, 5.2, 3.0]}><C p={[0, 0.2, 0]} r={0.015} h={0.8} c="#ffffff" n={4} /><S p={[0, -0.7, 0]} r={0.38} c="#fffdf0" s={[1, 1.1, 1]} e={0.5} ombre={false} /></group>
	</Salle>
	<Plancher l={10} p={24} axe="z" graine={7} neuf />
</Pos>);

// ================================================================ 3. LE SALON
const SLIDE = 5.4;
/** Le salon : canapé face à la télé (mur de droite), table basse, fauteuil, bibliothèques, fenêtre à rideaux. La seconde molette est derrière la télé ; `molette` fait glisser le meuble pour la montrer. */
export const Salon: React.FC<{molette?: boolean; valeur?: number}> = ({molette = false, valeur = 1}) => (<Pos o={SALON}>
	<Eclairage cible={[0, 2, 0]} zone={18} dir={[-14, 24, 26]} hemi={1.5} force={2.0} />
	<Salle l={20} p={14} H={5.8} fond="#f7cf72" motif="#fff0b8" style="rayures" lambris="#fdf6e6" lambrisH={1.7} lambrisFond={false}>
		<Fenetre p={[-6.3, 3.9, -7]} l={4.2} hh={3.4} rideau="#e8743a" cle="salon" />
		<R p={[-6.3, 0.85, -6.72]} s={[3.6, 1.6, 0.34]} c="#ffffff" a={0.05} />{Array.from({length: 10}, (_, i) => <B key={i} p={[-7.9 + i * 0.36, 0.85, -6.53]} s={[0.05, 1.4, 0.04]} c="#e0e0e8" ombre={false} />)}
		<TachePorte p={[-3.4, 0.03, -1.0]} s={[4.0, 6.8]} rot={0.28} />
		{/* le mur du fond : la télé (et la molette cachée derrière), bibliothèques, horloge */}
		<Molette p={[1.5, 1.8, -7]} valeur={valeur} r={0.5} etiquette={molette} plat />
				<group position={[molette ? SLIDE : 0, 0, 0]}><MeubleTV p={[1.5, 0, -6.0]} /></group>
		<Horloge p={[9.94, 4.7, -5.9]} ry={-90} r={0.8} />
		<Biblio p={[-2.6, 0, -6.35]} l={3.0} hh={4} k={6} /><Biblio p={[7.4, 0, -6.35]} l={4.4} hh={4} k={3} />
		<group position={[-2.6, 3.95, -6.3]}><Vase p={[0, 0, 0]} c="#2f9aa8" s={0.8} /></group>
		{/* mur de droite : buffet, miroir, photos */}
		<Buffet p={[9.2, 0, 1.6]} ry={-90} /><group position={[9.2, 1.5, 1.6]}><Lamp p={[0, 0, -1.8]} /><Vase p={[0, 0, 0.3]} c="#2f9aa8" s={1.0} /><Livres p={[0, 0, 1.6]} n={4} k={2} rot={90} /><Peluche p={[0, 0, -0.6]} s={0.6} c="#ffd23a" rot={-90} /></group>
		<Miroir p={[9.94, 4.2, 1.6]} ry={-90} r={1.05} />
		{[[9.94, 4.4, -2.4, 1.3, 1.0, 2], [9.94, 3.7, -4.2, 1.1, 1.4, 0], [9.94, 4.5, 4.6, 1.5, 1.1, 5], [9.94, 3.6, 5.9, 1.0, 1.2, 1]].map(([x, y, z, l, hh, i], k) =>
			<CadrePhoto key={k} p={[x as number, y as number, z as number]} ry={-90} i={i as number} l={l as number} hh={hh as number} bois={["#6a4426", "#d9b44a", "#ffffff", "#2a2a30"][k]} />)}
		{/* mur de gauche */}
		<Console p={[-9.3, 0, -1.4]} ry={90} l={3.2} /><Miroir p={[-9.94, 3.7, -1.4]} ry={90} r={1.1} /><group position={[-9.3, 1.27, -1.4]}><Vase p={[0, 0, 0.5]} c="#ff8fb1" s={0.9} /><Livres p={[0, 0, -0.8]} n={3} k={1} rot={90} /></group>
		<Poster p={[-9.94, 3.8, -5.2]} ry={90} k="montagne" l={2.2} hh={3.0} /><CadrePhoto p={[-9.94, 3.6, 2.4]} ry={90} i={4} l={1.6} hh={1.2} /><CadrePhoto p={[-9.94, 4.4, 3.8]} ry={90} i={1} l={1.0} hh={1.3} bois="#d9b44a" /><CadrePhoto p={[-9.94, 3.3, 5.0]} ry={90} i={6} l={1.1} hh={0.9} bois="#ffffff" />
		<Porte2 p={[-9.94, 0, 4.6]} ry={90} c="#2f6fb8" /><Interrupteur p={[-9.96, 2.2, 6.4]} ry={90} n={2} /><Prise p={[-9.96, 0.9, 1.4]} ry={90} />
		<Plante2 p={[-8.6, 0, -5.8]} s={1.2} /><Plante2 p={[9.0, 0, 6.0]} s={1.0} pot="#4fb3ff" />
		{/* le coin télé : canapé face à l'écran (de dos vu d'ici), table basse, fauteuil, tapis */}
		<Tapis pos={[0.4, 0, 0.2]} l={10.0} p={7.4} couleur="#e8743a" bord="#ffe9c4" />
		<Canape p={[-3.6, 0, 1.6]} ry={152} /><Chat p={[-1.2, 0.9, 0.2]} rot={152} />
		<TableBasse p={[0.0, 0, -1.6]} ry={-28} /><Fauteuil p={[5.0, 0, 0.8]} ry={-150} c="#e8473c" />
		<Lampadaire p={[-6.6, 0, -1.2]} />
		<Peluche p={[-1.5, 0.03, 5.4]} s={0.7} c="#7fd0ff" rot={20} />
		{[[-3.0, 4.6, "#e8343a"], [-2.2, 5.0, "#ffd23a"], [-2.6, 5.8, "#4fb3ff"]].map(([x, z, c], i) => <R key={i} p={[x as number, 0.2, z as number]} s={[0.4, 0.4, 0.4]} c={c as string} a={0.05} rot={[0, i * 0.7, 0]} />)}
		<Baskets p={[5.6, 0, 5.2]} rot={-40} c="#2fb7a6" />
		<group position={[-1.2, 0.03, 4.4]} rotation={[0, 0.5, 0]}><R p={[0, 0.04, 0]} s={[0.8, 0.08, 0.5]} c="#4fb3ff" a={0.05} /><R p={[0.1, 0.12, 0.05]} s={[0.8, 0.08, 0.5]} c="#ffd23a" a={0.05} /></group>
	</Salle>
	<Plancher l={20} p={14} graine={11} palette={["#b8814c", "#a97644", "#c28a54", "#b17a48"]} neuf />
</Pos>);

// ================================================================ 4. LA CAVE
const Faisceau: React.FC<{c: V3}> = ({c}) => (<mesh position={[c[0], 2.8, c[2]]} scale={[TROU.l / TROU.p * 1.0, 1, 1]} rotation={[0, Math.PI / 4, 0]}>
	<cylinderGeometry args={[1.5, 2.9, 5.6, 4, 1, true]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.17} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>);
const LumiereCave: React.FC<{trou: boolean}> = ({trou}) => {
	const {scene} = useThree();
	scene.background = new THREE.Color("#14121a"); scene.fog = null;
	const spot = React.useMemo(() => {
		const s = new THREE.SpotLight("#fff0cc", 190, 0, 0.62, 0.35, 2);
		s.position.set(TROU.x, 8.0, TROU.z); s.target.position.set(TROU.x, 0, TROU.z);
		s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.05; s.shadow.radius = 3; s.shadow.camera.near = 1; s.shadow.camera.far = 20;
		return s;
	}, []);
	return (<>
		<hemisphereLight args={["#cfd8ff", "#6a5a48", 1.05]} /><directionalLight color="#a9bbe8" intensity={0.8} position={[-10, 14, 24]} />
		{trou && <><primitive object={spot} /><primitive object={spot.target} /></>}
		<pointLight color="#ffd79a" intensity={85} distance={30} decay={1.4} position={[3.4, 4.6, -0.5]} />
	</>);
};
/** La cave sous la chambre : pierres, étagères de bocaux, cartons, chaudière, établi, ampoule nue, et le trou du plafond (prop `trou`) qui laisse tomber un faisceau et des débris. */
export const Cave: React.FC<{trou?: boolean}> = ({trou = false}) => {
	const L = 18, P = 12, H = 5.6;
	const solT = matT("beton-cave-mat", betonCave([4, 3]), 0.9), mur = (rep: [number, number], k: string) => matT(`pierres-${k}`, pierres(rep), 0.95);
	return (<Pos o={CAVE}>
		<LumiereCave trou={trou} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={solT}><planeGeometry args={[L, P]} /></mesh>
		<mesh position={[0, H / 2, -P / 2]} receiveShadow material={mur([3, 1], "f")}><planeGeometry args={[L, H]} /></mesh>
		<mesh position={[-L / 2, H / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={mur([2, 1], "g")}><planeGeometry args={[P, H]} /></mesh>
		<mesh position={[L / 2, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow material={mur([2, 1], "d")}><planeGeometry args={[P, H]} /></mesh>
		{/* le plafond : le dessous du plancher de la chambre, solives et planches, avec son trou */}
		{trou ? (<>
			<B p={[(-L / 2 + TROU.x - TROU.l / 2) / 2, H + 0.2, 0]} s={[TROU.x - TROU.l / 2 + L / 2, 0.4, P]} c="#6b4a2e" /><B p={[(L / 2 + TROU.x + TROU.l / 2) / 2, H + 0.2, 0]} s={[L / 2 - TROU.x - TROU.l / 2, 0.4, P]} c="#6b4a2e" />
			<B p={[TROU.x, H + 0.2, (-P / 2 + TROU.z - TROU.p / 2) / 2]} s={[TROU.l, 0.4, TROU.z - TROU.p / 2 + P / 2]} c="#6b4a2e" /><B p={[TROU.x, H + 0.2, (P / 2 + TROU.z + TROU.p / 2) / 2]} s={[TROU.l, 0.4, P / 2 - TROU.z - TROU.p / 2]} c="#6b4a2e" />
			{[0, 1, 2, 3, 4, 5].map((i) => <B key={i} p={[TROU.x + (i % 2 ? 1 : -1) * (TROU.l / 2 - 0.05), H - 0.04, TROU.z + (i - 2.5) * 0.5]} s={[0.5 + (i % 3) * 0.2, 0.06, 0.4]} c="#d9ac6e" rot={[0, 0, (i % 2 ? 0.7 : -0.7)]} />)}
			<Faisceau c={[TROU.x, 0, TROU.z]} />
			{Array.from({length: 14}, (_, i) => <S key={i} p={[TROU.x + (alea(i, 1) - 0.5) * 4.4, 0.8 + alea(i, 2) * 4.2, TROU.z + (alea(i, 3) - 0.5) * 3.6]} r={0.02 + alea(i, 4) * 0.03} c="#fff6d8" e={1.0} ombre={false} />)}
			{/* débris sous le trou */}
			{Array.from({length: 7}, (_, i) => <B key={i} p={[TROU.x + (alea(i, 5) - 0.5) * 3.8, 0.1 + (i % 3) * 0.13, TROU.z + (alea(i, 6) - 0.5) * 3.4]} s={[1.6 + alea(i, 7), 0.14, 0.7]} c={["#8a5a34", "#a8743e", "#7a4a28"][i % 3]} rot={[alea(i, 8) * 0.3, alea(i, 9) * 3, alea(i, 10) * 0.3]} />)}
			{Array.from({length: 8}, (_, i) => <R key={i} p={[TROU.x + (alea(i, 11) - 0.5) * 4.2, 0.18, TROU.z + (alea(i, 12) - 0.5) * 3.8]} s={[0.4 + alea(i, 13) * 0.4, 0.3, 0.35]} c="#e8e4da" a={0.1} r={1} rot={[alea(i, 14), alea(i, 15) * 3, 0]} />)}
			<Sol p={[TROU.x, 0.04, TROU.z]} s={[5.4, 4.8]} c="#e8e0cc" op={0.22} />
			<group position={[TROU.x + 1.4, 0.2, TROU.z + 1.8]} rotation={[0, 0.6, 0]}><R p={[0, 0.1, 0]} s={[0.5, 0.2, 1.0]} c="#ff8a1f" a={0.1} /></group>
		</>) : <B p={[0, H + 0.2, 0]} s={[L, 0.4, P]} c="#6b4a2e" />}
		{[-7.4, -2.8, -1.2, 3.4, 7.6].map((x) => <Poutre key={x} p={[x, H - 0.4, 0]} l={P} />)}
		<Tuyau a={[-8.9, 5.0, -5.8]} b={[2.2, 5.0, -5.8]} /><Tuyau a={[2.2, 5.0, -5.8]} b={[2.2, 4.8, -4.4]} r={0.1} /><Tuyau a={[-8.9, 4.7, -5.8]} b={[-8.9, 4.7, 5.0]} c="#9aa0ae" r={0.1} /><Tuyau a={[8.9, 5.1, -5.8]} b={[8.9, 5.1, 5.0]} c="#c7733a" r={0.1} />
		{/* le fond : étagères de bocaux, chaudière, casier à bouteilles, boîte à fusibles */}
		<EtagereBocaux p={[-5.2, 0, -5.3]} l={6.4} /><Chaudiere p={[1.9, 0, -4.9]} /><Casier p={[6.7, 0, -5.9]} />
		<group position={[-1.1, 3.0, -5.9]}><R p={[0, 0, 0.12]} s={[1.3, 1.8, 0.24]} c="#9aa0ae" a={0.04} />{[-0.3, 0, 0.3].map((x) => [0.5, 0.1, -0.3, -0.7].map((y) => <B key={`${x}${y}`} p={[x, y, 0.27]} s={[0.12, 0.2, 0.06]} c={y > 0 ? "#e8343a" : "#1c1b22"} ombre={false} />))}<C p={[0.9, -0.6, 0.1]} r={0.03} h={1.4} c="#1c1b22" n={5} /></group>
		{/* mur de gauche : établi, panneau d'outils, échelle, seaux */}
		<Etabli p={[-8.0, 0, -1.3]} ry={90} /><Tableau p={[-8.9, 3.9, -1.3]} ry={90} /><Echelle p={[-7.6, 0, 3.6]} ry={90} /><Seau p={[-7.9, 0, 1.9]} c="#ffd23a" /><Seau p={[-7.9, 0.9, 1.9]} c="#e8343a" s={0.9} /><Seau p={[-7.5, 0, 2.6]} c="#2f6fd0" s={0.8} />
		<Carton p={[-7.9, 0, 5.2]} etiquette={["NOËL"]} /><Carton p={[-7.9, 1.3, 5.2]} ry={10} l={1.6} hh={1.1} etiquette={["LIVRES"]} /><Carton p={[-6.0, 0, 5.3]} ry={-8} etiquette={["VÊTEMENTS", "BÉBÉ"]} />
		{/* mur de droite : vélo, fauteuil sous un drap, valises, soupirail */}
		<Velo p={[8.2, 0, -1.2]} c="#e8343a" rot={Math.PI / 2 + 0.15} /><Drap p={[7.6, 0, 2.4]} l={3.2} hh={2.6} d={2.2} /><Drap p={[-3.4, 0, 2.8]} ry={20} l={2.8} hh={2.0} d={2.2} />
		<group position={[7.7, 0, 5.0]}><R p={[0, 0.6, 0]} s={[2.4, 1.2, 0.9]} c="#8a5a34" a={0.08} /><B p={[0, 0.6, 0.46]} s={[2.0, 0.08, 0.04]} c="#d9b44a" ombre={false} /><R p={[-0.1, 1.5, 0]} s={[1.8, 0.8, 0.8]} c="#4a6fa8" a={0.08} rot={[0, 0.1, 0]} /></group>
		<Fenetre p={[8.9, 4.2, 1.0]} ry={-90} l={2.2} hh={0.9} cle="soupirail" soir />
		{[-0.7, -0.25, 0.25, 0.7].map((x) => <C key={x} p={[8.78, 4.2, 1.0 + x]} r={0.03} h={1.1} c="#2a2a30" n={5} />)}
		<Carton p={[3.4, 0, 4.6]} ry={20} etiquette={["VAISSELLE"]} /><Carton p={[5.3, 0, 4.8]} ry={-12} l={1.5} hh={1.0} etiquette={["JOUETS"]} />
		<group position={[0.5, 5.6, -1.0]}><C p={[0, -0.5, 0]} r={0.012} h={1.0} c="#2a2a30" n={4} /><Lueur p={[0, -1.1, 0]} r={0.22} c="#fff2a8" e={2.2} /><C p={[0, -0.85, 0]} r={0.12} h={0.2} c="#9aa0ae" n={8} /></group>
		<Toile p={[-8.7, 5.1, -5.7]} rot={[0, 20, 0]} s={1.2} /><Toile p={[8.7, 5.1, -5.7]} rot={[0, -20, 0]} s={1.2} /><Toile p={[-8.8, 5.1, 5.6]} rot={[0, 70, 0]} s={1.0} />
		<Sol p={[4.5, 0.02, 1.5]} s={[3.0, 1.6]} c="#3a4a7a" op={0.25} />
	</Pos>);
};

// ================================================================ banc d'essai
export {MaisonFamille, MAISON_X} from "./Exterieur";
const PEAU = "#ffe0c2";
const act = (nom: string, tenue: object, pos: V3, o: Partial<Acteur> = {}): Acteur => ({nom, ...(tenue as any), peau: PEAU, pos, ...o} as Acteur);
const CROISES = {brasDevant: [-22, 84] as [number, number], brasFond: [22, -84] as [number, number]}, HANCHES = {brasDevant: [-42, 58] as [number, number], brasFond: [40, -50] as [number, number]};
const [CX, KX, SX, VX] = [CHAMBRE_FOND[0], COULOIR[0], SALON[0], CAVE[0]];
export const PLANS_MAISON: PlanEssai[] = [
	{cam: {pos: [CX + 0.5, 3.0, 16], vise: [CX + 0.5, 2.9, -3], fov: 40, avance: 0.04}, decor: () => <ChambreDuFond valeur={37} age="ado" />,
		acteurs: () => [act("toi", TOI2, [CX - 2.4, 0, -1.6], {tour: 0.4, yeux: "ouvert", bouche: "o", pose: {...CROISES, tete: -4}}), act("lina", LINA2, [CX + 5.4, 0, 1.2], {tour: 0.5, gauche: true, yeux: "content", bouche: "sourire", pose: HANCHES})]},
	{cam: {pos: [CX + 2.6, 3.0, 9.6], vise: [CX + 0.2, 1.9, -6], fov: 40, avance: 0.04}, decor: () => <ChambreDuFond valeur={68} age="ado" trou />,
		acteurs: () => [act("toi", TOI2, [CX + 0.2, 0, -0.9], {tour: 0.5, yeux: "surpris", bouche: "o", pose: {brasDevant: [-150, -168], brasFond: CROISES.brasFond}}), act("lina", LINA2, [CX + 4.2, 0, 1.4], {tour: 0.5, gauche: true, yeux: "ouvert", bouche: "ligne", pose: CROISES})]},
	{cam: {pos: [KX, 2.9, 15.5], vise: [KX, 2.8, -12], fov: 38, avance: 0.04}, decor: () => <Couloir ouverte valeur={30} />,
		acteurs: () => [act("lina", LINA2, [KX - 1.4, 0, -2.0], {tour: 0.5, yeux: "ouvert", bouche: "sourire", pose: HANCHES}), act("maman", MAMAN2, [KX + 1.8, 0, 3.4], {tour: 0.4, gauche: true, yeux: "ouvert", bouche: "ligne", pose: CROISES})]},
	{cam: {pos: [KX + 1.2, 2.0, 6.5], vise: [KX, 2.8, -12], fov: 34, avance: 0.04}, decor: () => <Couloir valeur={80} />,
		acteurs: () => [act("toi", TOI2, [KX - 0.3, 0, -5.2], {tour: 0.4, yeux: "blase", bouche: "ligne", pose: CROISES}), act("papa", PAPA2, [KX + 1.9, 0, -2.0], {tour: 0.5, gauche: true, yeux: "ouvert", bouche: "sourire", pose: HANCHES})]},
	{cam: {pos: [SX + 1.5, 3.4, 17.5], vise: [SX + 1.0, 2.3, -1], fov: 42, avance: 0.04}, decor: () => <Salon />,
		acteurs: () => [act("papy", PAPY2, [SX - 1.2, 0, 2.6], {tour: 0.5, yeux: "blase", bouche: "ligne", pose: CROISES}), act("toi", TOI2, [SX + 2.2, 0, 3.4], {tour: 0.5, gauche: true, yeux: "ouvert", bouche: "o", pose: HANCHES}), act("maman", MAMAN2, [SX + 6.4, 0, 2.2], {tour: 0.6, gauche: true, yeux: "content", bouche: "sourire", pose: {}})]},
	{cam: {pos: [SX + 1.6, 2.5, 6.4], vise: [SX + 1.6, 2.9, -7], fov: 32, avance: 0.04}, decor: () => <Salon molette valeur={55} />,
		acteurs: () => [act("toi", TOI2, [SX - 0.6, 0, -2.4], {tour: 0.5, yeux: "surpris", bouche: "o", pose: {brasDevant: [-100, -40], brasFond: HANCHES.brasFond}}), act("lina", LINA2, [SX + 3.8, 0, -3.0], {tour: 0.5, gauche: true, yeux: "ouvert", bouche: "o", pose: {}})]},
	{cam: {pos: [VX - 1.5, 2.8, 15], vise: [VX, 2.5, -1.5], fov: 40, avance: 0.04}, decor: () => <Cave />,
		acteurs: () => [act("toi", TOI2, [VX - 3.6, 0, 3.4], {tour: 0.5, yeux: "ouvert", bouche: "o", pose: HANCHES}), act("papy", PAPY2, [VX + 1.2, 0, 2.0], {tour: 0.5, gauche: true, yeux: "blase", bouche: "ligne", pose: CROISES})]},
	{cam: {pos: [VX - 0.5, 2.0, 10.5], vise: [VX - 2.2, 3.9, 0], fov: 38, avance: 0.04}, decor: () => <Cave trou />,
		acteurs: () => [act("toi", TOI2, [VX - 5.2, 0, 3.6], {tour: 0.4, yeux: "surpris", bouche: "o", pose: {brasDevant: [-120, -100], brasFond: CROISES.brasFond}}), act("lina", LINA2, [VX - 0.2, 0, 4.0], {tour: 0.6, gauche: true, yeux: "ouvert", bouche: "ligne", pose: CROISES})]},
	...PLANS_EXTERIEUR,
];
export const EssaiMaison: React.FC = () => <ImageEssai plan={PLANS_MAISON[useCurrentFrame()]} t={1.3} />;

// ---------------------------------------------------------------- banc d'échelle : PAPA2 et TOI2 debout à côté des gros meubles, à la même profondeur, caméra à 1,6
const dbt = (nom: string, tenue: object, x: number, z: number): Acteur => act(nom, tenue, [x, 0, z], {tour: 0.5, yeux: "ouvert", bouche: "ligne", pose: {}});
const ech = (cam: PlanEssai["cam"], decor: () => React.ReactNode, a: [number, number], b: [number, number]): PlanEssai => ({cam, decor, acteurs: () => [dbt("papa", PAPA2, a[0], a[1]), dbt("toi", TOI2, b[0], b[1])]});
export const PLANS_ECHELLE_MAISON: PlanEssai[] = [
	ech({pos: [CX - 3, 1.6, 5], vise: [CX - 3, 2.2, -5], fov: 40, avance: 0}, () => <ChambreDuFond />, [CX - 3.2, -3.8], [CX - 0.1, -5.2]),
	ech({pos: [CX + 5, 1.6, 6], vise: [CX + 5.5, 2.2, -6], fov: 40, avance: 0}, () => <ChambreDuFond />, [CX + 4.9, -5.2], [CX + 3.0, -5.2]),
	ech({pos: [CX + 3.5, 1.6, 13], vise: [CX + 6.5, 2.1, 4], fov: 40, avance: 0}, () => <ChambreDuFond />, [CX + 6.0, 4.3], [CX + 4.8, 4.3]),
	ech({pos: [KX, 1.6, 15], vise: [KX, 2.0, 4], fov: 40, avance: 0}, () => <Couloir />, [KX + 2.6, 8.0], [KX - 2.6, 8.0]),
	ech({pos: [SX + 0.5, 1.6, 12], vise: [SX + 0.5, 2.0, 0], fov: 40, avance: 0}, () => <Salon />, [SX - 0.6, 1.6], [SX + 3.2, 0.8]),
	ech({pos: [SX + 2, 1.6, 2], vise: [SX + 2, 2.2, -7], fov: 40, avance: 0}, () => <Salon />, [SX + 3.8, -5.6], [SX - 0.9, -5.6]),
	ech({pos: [VX + 0.5, 1.6, 7], vise: [VX + 0.5, 2.2, -5], fov: 40, avance: 0}, () => <Cave />, [VX - 1.9, -4.4], [VX + 4.3, -4.4]),
	ech({pos: [VX - 3, 1.6, 6], vise: [VX - 6, 2.0, -1.3], fov: 40, avance: 0}, () => <Cave />, [VX - 5.6, -1.3], [VX - 4.6, -0.6]),
	ech({pos: [MAISON_FAMILLE[0] + 5, 1.6, 14], vise: [MAISON_FAMILLE[0] + 5, 2.5, -2], fov: 40, avance: 0}, () => <MaisonFamille panneau="avendre" />, [MAISON_FAMILLE[0] + 1.5, -1.4], [MAISON_FAMILLE[0] - 4.6, -2.6]),
];
export const EchelleMaison: React.FC = () => <ImageEssai plan={PLANS_ECHELLE_MAISON[useCurrentFrame()]} t={1.3} />;
