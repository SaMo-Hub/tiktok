// FILM « gravité ×100 » — assemblage des chapitres et rendu. Les plans sont dans Ch1.tsx, Ch2.tsx… (un fichier par chapitre).
import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {usePret} from "../moteur/Perso";
import {Camera, Effets} from "../Fiche";
import {reglerTrait} from "../plat/Heros";
import {Acteurs, Cam, FPS, LIGNES, V3, ancre, camA} from "./Scene";
import {Ctx, ENCRE, PLANS_CH1, Plan, decorExterieur} from "./Ch1";
import {PLANS_CH2} from "./Ch2";

export const PLANS: Plan[] = [...PLANS_CH1, ...PLANS_CH2];
/** Dernière ligne mise en scène : le film s'arrête à sa fin. */
export const DERNIERE_LIGNE = Math.max(...PLANS.map((p) => p.l));
export const DEBUTS = PLANS.map((p) => ancre(p.l, p.mot, p.occ));
export const DUREE = LIGNES[DERNIERE_LIGNE].fin + 0.5;
export const planA = (t: number) => {
	let n = 0;
	while (n + 1 < DEBUTS.length && DEBUTS[n + 1] <= t) n++;
	const fin = DEBUTS[n + 1] ?? DUREE;
	return {n, dt: Math.max(0, t - DEBUTS[n]), k: Math.min(1, Math.max(0, (t - DEBUTS[n]) / (fin - DEBUTS[n])))};
};

// ---------------------------------------------------------------- rendu
const Decor: React.FC<{plan: Plan; cam: Cam; c: Ctx}> = ({plan, cam, c}) => {
	usePret();
	return (<>
		<Camera pos={cam.pos} vise={cam.vise} fov={cam.fov} />
		{plan.decor ? plan.decor(c) : decorExterieur(plan.lieu)}
		<group position={[plan.dx ? plan.dx(c) : 0, 0, 0]}>{plan.objets?.(c)}</group>
		<Effets />
	</>);
};
const Image: React.FC<{t: number; numero?: number}> = ({t, numero}) => {
	reglerTrait(ENCRE, 5);
	const {n, dt, k} = planA(t), plan = PLANS[n], c = {t, dt, k}, dx = plan.dx ? plan.dx(c) : 0, cam = camA(plan.cam, k, dx);
	const acteurs = (plan.acteurs?.(c) ?? []).map((a) => ({...a, pos: [a.pos[0] + dx, a.pos[1], a.pos[2]] as V3}));
	return (<AbsoluteFill style={{background: "#000"}}>
		{plan.lieu !== "aucun" && (<>
			<AbsoluteFill style={{filter: `blur(${cam.flou ?? 0.5}px)`, transform: "scale(1.03)"}}>
				<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 32}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><Decor plan={plan} cam={cam} c={c} /></ThreeCanvas>
			</AbsoluteFill>
			<Acteurs cam={cam} acteurs={acteurs} t={t} />
		</>)}
		{plan.insert?.(c)}
		{numero !== undefined && <div style={{position: "absolute", top: 20, left: 30, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill"}}>{numero}</div>}
	</AbsoluteFill>);
};
export const Film: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	return <AbsoluteFill><Image t={t} /><Audio src={staticFile("ep/gravite/voice.mp3")} /></AbsoluteFill>;
};
/** Relecture : une image au milieu de chaque plan. */
export const ApercuFilm: React.FC = () => {
	const j = useCurrentFrame();
	return <Image t={(DEBUTS[j] + (DEBUTS[j + 1] ?? DUREE)) / 2} numero={j} />;
};
