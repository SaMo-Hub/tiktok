import React from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {BASE, TeteBase, TeteBaseProps} from "./TeteBase";

// Planche de travail : à gauche la tête de référence (The Gulf Wars), à droite notre tête de base.
const PAIRES: {nom: keyof typeof BASE; p: TeteBaseProps}[] = [
	{nom: "neutre", p: {regard: 0.35}},
	{nom: "fier", p: {regard: 0.15, inclinaison: -4}},
	{nom: "content", p: {regard: 0}},
	{nom: "rire", p: {regard: 0.1}},
	{nom: "soupcon", p: {regard: 0.4}},
	{nom: "pensif", p: {regard: 0.3}},
	{nom: "crie", p: {regard: 0.5, inclinaison: 6}},
	{nom: "clin", p: {regard: 0.3, inclinaison: -8}},
	{nom: "sceptique", p: {regard: 0.5}},
	{nom: "calme", p: {regard: 0.2, lumiere: -1}},
	{nom: "inquiet", p: {regard: 0.45}},
];

export const Base: React.FC = () => (
	<AbsoluteFill style={{background: "#2b2421"}}>
		{PAIRES.map(({nom, p}, i) => {
			const col = i % 3, lig = Math.floor(i / 3);
			return (
				<div key={nom} style={{position: "absolute", left: col * 640, top: lig * 480, width: 640, height: 480}}>
					<Img src={staticFile(`ref2/${BASE[nom].ref}.png`)} style={{position: "absolute", left: 4, top: 4, width: 314, height: 472, objectFit: "cover"}} />
					<div style={{position: "absolute", left: 322, top: 4, width: 314, height: 472, background: "#e9e2d6"}} />
					<svg viewBox="0 0 314 472" width={314} height={472} style={{position: "absolute", left: 322, top: 4}}>
						<g transform="translate(150,250) scale(1.02)"><TeteBase expression={nom} {...p} /></g>
					</svg>
					<div style={{position: "absolute", left: 330, top: 10, font: "700 16px sans-serif", color: "#7a6a5e"}}>{nom}</div>
				</div>
			);
		})}
	</AbsoluteFill>
);
