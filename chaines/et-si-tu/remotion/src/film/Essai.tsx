// BANC D'ESSAI COMMUN — rend un plan : décor 3D + personnages 2D projetés (échelle du nouveau monde, PX2).
// Chaque fichier de lieux (film/lieux/*.tsx) définit ses `PlanEssai` et une composition d'images fixes avec `ImageEssai`.
import React from "react";
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {usePret} from "../moteur/Perso";
import {Camera, Effets} from "../Fiche";
import {reglerTrait} from "../plat/Heros";
import {Acteur, Acteurs, Cam, V3, camA} from "./Scene";

/** Pixels du dessin par unité de scène : un personnage (520 px) mesure 3,1 unités. */
export const PX2 = 168;
/** `decor` : tout le décor 3D du plan, lumières comprises. `dx` : travelling le long de x (caméra et acteurs suivent). `insert` : dessin 2D par-dessus tout. */
export type PlanEssai = {cam: Cam; decor: (t: number) => React.ReactNode; acteurs?: (t: number) => Acteur[]; objets?: (t: number) => React.ReactNode;
	dx?: (t: number) => number; insert?: (t: number) => React.ReactNode};
const Decor: React.FC<{plan: PlanEssai; cam: Cam; t: number}> = ({plan, cam, t}) => {
	usePret();
	return (<><Camera pos={cam.pos} vise={cam.vise} fov={cam.fov} />{plan.decor(t)}{plan.objets?.(t)}<Effets /></>);
};
/** Calque des dessins 2D posés sur le canevas 3D. Chrome ne repeignait qu'une partie de ce calque d'une image à l'autre
 *  (personnages sans jambes, personnages qui disparaissent, dans les rendus en suite seulement). Deux garde-fous :
 *  le calque est REMONTÉ à chaque image (`key` = numéro d'image), et la capture attend deux tours de peinture du navigateur. */
const Calque: React.FC<{children: React.ReactNode}> = ({children}) => {
	const f = useCurrentFrame();
	React.useLayoutEffect(() => {
		const h = delayRender(`peinture du calque 2D, image ${f}`);
		let fini = false;
		const fin = () => {if (!fini) {fini = true; continueRender(h);}};
		requestAnimationFrame(() => requestAnimationFrame(fin));
		const secours = setTimeout(fin, 150);
		return () => {clearTimeout(secours); fin();};
	}, [f]);
	return <AbsoluteFill key={f} style={{transform: "translateZ(0)"}}>{children}</AbsoluteFill>;
};
/** Une image du plan à l'instant t (secondes) ; k = avancement du plan de 0 à 1 (la caméra avance un peu). */
export const ImageEssai: React.FC<{plan: PlanEssai; t: number; k?: number}> = ({plan, t, k = 0.5}) => {
	reglerTrait("#141018", 5);
	const dx = plan.dx ? plan.dx(t) : 0, cam = camA(plan.cam, k, dx);
	return (<AbsoluteFill style={{background: "#000"}}>
		<AbsoluteFill style={{filter: `blur(${cam.flou ?? 0}px)`, transform: cam.flou ? "scale(1.03)" : undefined}}>
			<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 32}} gl={{antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><Decor plan={plan} cam={cam} t={t} /></ThreeCanvas>
		</AbsoluteFill>
		<Calque>
			<Acteurs cam={cam} acteurs={(plan.acteurs?.(t) ?? []).map((a) => ({...a, pos: [a.pos[0] + dx, a.pos[1], a.pos[2]] as V3}))} t={t} px={PX2} />
			{plan.insert?.(t)}
		</Calque>
	</AbsoluteFill>);
};
