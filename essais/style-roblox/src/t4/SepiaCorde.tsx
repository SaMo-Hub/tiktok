// Traitement « flash-back 1966 » de La corde de lettres partie 2 (v12) : post-traitement CSS posé AUTOUR du canevas 3D (aucun changement du rendu 3D) :
// désaturé et teinté sépia, contraste adouci, vignette sombre aux coins, léger grain qui bouge image par image. `k` 1 = plein sépia, 0 = couleur normale
// (le retour en couleur est progressif : fondu de `k`, en 4a et en 7d). Sans effet (k = 0) : aucun filtre, aucune surcouche.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";

/** `souvenir` 0…1 (v2) : légère désaturation et vignette douce, sans teinte sépia (8a-8b : la corde d'avant la coupure). */
export const SepiaCorde: React.FC<{k: number; souvenir?: number; children: React.ReactNode}> = ({k, souvenir = 0, children}) => {
	const f = useCurrentFrame(), a = Math.max(0, Math.min(1, k)), so = Math.max(0, Math.min(1, souvenir));
	if (a <= 0.001 && so > 0.001) return (<AbsoluteFill>
		<AbsoluteFill style={{filter: `saturate(${(1 - 0.3 * so).toFixed(3)}) contrast(${(1 - 0.04 * so).toFixed(3)}) brightness(${(1 - 0.03 * so).toFixed(3)})`}}>{children}</AbsoluteFill>
		<AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 50%, rgba(40,30,50,0) 45%, rgba(40,30,50,0.42) 100%)", opacity: so, pointerEvents: "none"}} />
	</AbsoluteFill>);
	if (a <= 0.001) return <>{children}</>;
	const filtre = `sepia(${(1 * a).toFixed(3)}) saturate(${(1 + 0.1 * a).toFixed(3)}) contrast(${(1 + 0.14 * a).toFixed(3)}) brightness(${(1 - 0.3 * a).toFixed(3)})`;
	const graine = (f * 7) % 97;
	return (<AbsoluteFill>
		<AbsoluteFill style={{filter: filtre}}>{children}</AbsoluteFill>
		<AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 50%, rgba(30,16,4,0) 38%, rgba(30,16,4,0.7) 100%)", opacity: a, pointerEvents: "none"}} />
		<AbsoluteFill style={{background: "rgba(150,95,45,0.28)", mixBlendMode: "multiply", opacity: a, pointerEvents: "none"}} />
		<svg width="100%" height="100%" style={{position: "absolute", inset: 0, opacity: 0.34 * a, mixBlendMode: "overlay", pointerEvents: "none"}}>
			<filter id="grain-corde"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={graine} /><feColorMatrix type="saturate" values="0" /></filter>
			<rect width="100%" height="100%" filter="url(#grain-corde)" />
		</svg>
	</AbsoluteFill>);
};
