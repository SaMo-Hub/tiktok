// Démonstration de l'habillage « Costard blanc » (21/12/2026) : chaque outil de HabillageCostard.tsx, ~12 s.
import React from "react";
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from "remotion";
import {Aberration, BullePensee, EcranTel, File, FlashBlanc, Glitch, PlanCam, Secousse, SousTitresKaraoke, type MotVoix, type StyleMot} from "./HabillageCostard";

export const N_DEMO_HAB = 360;
const BRUT: [string, number, number][] = [
	["Mon", 0.1, 0.3], ["beau-père", 0.35, 0.7], ["m'a", 0.75, 0.95], ["offert", 1.0, 1.3], ["dix", 1.35, 1.55], ["millions", 1.6, 2.15], ["pour", 2.3, 2.5], ["la", 2.55, 2.65], ["quitter.", 2.7, 3.0],
	["Je", 3.1, 3.25], ["lui", 3.3, 3.4], ["ai", 3.45, 3.55], ["dit", 3.6, 3.85], ["OK.", 4.0, 4.6],
	["Putain,", 5.6, 6.1], ["c'est", 6.3, 6.45], ["quoi", 6.5, 6.6], ["ce", 6.65, 6.8], ["bordel", 6.85, 7.3],
];
const MOTS: MotVoix[] = BRUT.map(([mot, debut, fin]) => ({mot, debut, fin}));
const STYLES: Record<string, StyleMot> = {dix: "vert", millions: "vert", "ok": "choc-vert", "putain": "rouge", bordel: "rouge"};
const FLASHS = [3.0];

const Fond: React.FC<{src: string; flip?: boolean}> = ({src, flip}) => (
	<AbsoluteFill style={{background: "#111"}}><Img src={staticFile(src)} style={{position: "absolute", left: -(1920 - 1080) / 2 - 20, top: 0, height: 1920, width: 1920, objectFit: "cover", transform: flip ? "scaleX(-1)" : undefined}} /></AbsoluteFill>
);

export const DemoHabillage: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	let plan: React.ReactNode;
	if (t < 3) plan = <PlanCam t={t} duree={3} zoom={0.2} roulis={4} derive={0.06}><Fond src="habillage/toro-00.jpg" /></PlanCam>;
	else if (t < 5.5) plan = <PlanCam t={t - 3} duree={2.5} zoom={0.22} roulis={-4} derive={-0.1}><Fond src="habillage/toro-05.jpg" flip /></PlanCam>;
	else if (t < 7.5) plan = <Aberration t={t} debut={5.5} decalage={12}><PlanCam t={t - 5.5} duree={2} sens="arriere" roulis={3} derive={0.05}><Fond src="habillage/toro-07.jpg" /></PlanCam></Aberration>;
	else if (t < 9.3) plan = <EcranTel t={t - 7.5} type="messages" penche={-8} contact="Camille" />;
	else if (t < 10.8) plan = <EcranTel t={t - 9.3} type="virement" penche={7} />;
	else plan = <EcranTel t={t - 10.8} type="camera" penche={-5} fond={<Fond src="habillage/toro-00.jpg" />} />;
	return (
		<AbsoluteFill style={{background: "#000"}}>
			<File t={t} coupe={7.5} duree={0.22}>
				<Secousse t={t} debut={4.0} duree={0.35} amp={0.025}>
					<Glitch t={t} debut={4.0}>{plan}</Glitch>
				</Secousse>
			</File>
			<BullePensee t={t} debut={3.3} fin={5.4} texte={"NE SURTOUT PAS\n*SOURIRE*"} />
			<SousTitresKaraoke mots={MOTS} t={t} styles={STYLES} masques={FLASHS} />
			<FlashBlanc t={t} debut={3.0} images={3} />
		</AbsoluteFill>
	);
};
