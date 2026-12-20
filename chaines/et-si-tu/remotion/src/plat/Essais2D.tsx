// Essai de style 2D à plat : la troupe, l'accroche (le car sur l'épaule) et la chambre à la molette.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ENCRE, Perso2D, Tenue2D} from "./Perso2D";

const TOI: Tenue2D = {haut: "#ff6a00", bas: "#1f3fb0", chaussures: "#ff2d2d", cheveux: ENCRE, coiffure: "epi", sweat: true};
const LINA: Tenue2D = {haut: "#00c46a", bas: "#ffcc00", chaussures: "#7a2cff", cheveux: "#b5521a", coiffure: "couettes", taille: 0.66, manches: "courtes"};
const ENZO: Tenue2D = {haut: "#7a2cff", bas: "#30323a", chaussures: "#ffffff", cheveux: "#ffd000", coiffure: "brosse", taille: 1.1, carrure: 1.25, manches: "courtes", bande: "#ffffff"};
const PAPY: Tenue2D = {haut: "#0f9d58", bas: "#a8703a", chaussures: "#5a3a26", cheveux: "#c9ccd6", coiffure: "couronne", taille: 0.95, lunettes: true, moustache: "#c9ccd6", boutons: true};
const MAMAN: Tenue2D = {haut: "#ff2f6d", bas: "#2a45d0", chaussures: "#2b2b33", cheveux: "#5a2e1a", coiffure: "chignon", boutons: true};
const PAPA: Tenue2D = {haut: "#1e90ff", bas: "#4a4038", chaussures: "#2b2b33", cheveux: "#3a2a1e", coiffure: "meche", taille: 1.05, moustache: "#3a2a1e", boutons: true};
const st = {stroke: ENCRE, strokeWidth: 8, strokeLinejoin: "round" as const};

const Ciel: React.FC = () => (<g>
	<rect width={1920} height={1080} fill="#27b4ff" />
	{[[260, 150, 1.1], [1180, 100, 0.8], [1640, 230, 1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff"><ellipse rx={110} ry={38} /><ellipse cx={-50} cy={-26} rx={56} ry={38} /><ellipse cx={34} cy={-36} rx={66} ry={46} /></g>)}
</g>);
const Arbre: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
	<rect x={-20} y={-150} width={40} height={150} fill="#a8551f" {...st} />
	<path d="M -130 -170 q -30 -90 50 -110 q 20 -80 110 -50 q 90 -10 80 80 q 50 60 -30 100 q -120 40 -210 -20 z" fill="#3fd23a" {...st} />
</g>);
const Maison: React.FC<{x: number; y: number; l: number; h: number; mur: string; toit: string; volets: string}> = ({x, y, l, h, mur, toit, volets}) => (<g transform={`translate(${x} ${y})`}>
	<rect x={0} y={-h} width={l} height={h} fill={mur} {...st} />
	<path d={`M -30 ${-h} L ${l / 2} ${-h - 190} L ${l + 30} ${-h} z`} fill={toit} {...st} />
	{[0.22, 0.74].map((f) => <g key={f} transform={`translate(${l * f} ${-h * 0.56})`}><rect x={-46} y={-60} width={92} height={120} fill="#9fe0ff" {...st} /><line x1={0} y1={-60} x2={0} y2={60} {...st} /><rect x={-86} y={-66} width={36} height={132} fill={volets} {...st} /><rect x={50} y={-66} width={36} height={132} fill={volets} {...st} /></g>)}
	<rect x={l * 0.44} y={-190} width={l * 0.12} height={190} fill={volets} {...st} />
</g>);
const Fiche: React.FC = () => (<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
	<Ciel />
	<rect y={770} width={1920} height={310} fill="#4fdc3c" /><line x1={0} y1={770} x2={1920} y2={770} {...st} />
	<Maison x={60} y={772} l={760} h={400} mur="#ffe08a" toit="#ff5a1f" volets="#1e6fe0" />
	<Maison x={1120} y={772} l={720} h={400} mur="#ffc2a8" toit="#e8401f" volets="#12a150" />
	<Arbre x={960} y={772} s={1.5} />
	<rect y={880} width={1920} height={90} fill="#ffe9c2" stroke={ENCRE} strokeWidth={8} />
	<Perso2D {...PAPA} x={240} y={930} s={0.84} yeux="neutre" bouche="sourire" />
	<Perso2D {...LINA} x={520} y={930} s={0.84} yeux="malin" bouche="sourire" pose={{brasG: 42, brasD: 42}} />
	<Perso2D {...TOI} x={800} y={930} s={0.84} yeux="blase" bouche="malin" pose={{brasG: 10, brasD: 10}} />
	<Perso2D {...ENZO} x={1120} y={930} s={0.84} yeux="colere" bouche="dents" pose={{brasG: 28, brasD: 28}} />
	<Perso2D {...PAPY} x={1420} y={930} s={0.84} yeux="content" bouche="sourire" pose={{brasD: 150}} />
	<Perso2D {...MAMAN} x={1700} y={930} s={0.84} yeux="choque" bouche="o" />
</svg>);
const Car: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
	<rect x={-520} y={-300} width={1040} height={300} rx={56} fill="#fff3c9" {...st} />
	<path d="M -520 -110 h 1040 v 54 q 0 56 -56 56 h -928 q -56 0 -56 -56 z" fill="#12b45c" {...st} />
	<rect x={-520} y={-136} width={1040} height={26} fill="#ffcc00" {...st} />
	{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${-420 + i * 150} -256)`}>
		<rect width={118} height={104} rx={14} fill="#8fdcff" {...st} />
		<circle cx={59} cy={66} r={34} fill={i % 3 === 1 ? "#c9f0b8" : "#fff"} stroke={ENCRE} strokeWidth={6} />
		<circle cx={48} cy={62} r={5} fill={ENCRE} /><circle cx={70} cy={62} r={5} fill={ENCRE} />
	</g>)}
	<rect x={438} y={-256} width={60} height={150} rx={12} fill="#8fdcff" {...st} />
	{[-330, 330].map((cx) => <g key={cx}><circle cx={cx} cy={10} r={74} fill="#2b2b33" {...st} /><circle cx={cx} cy={10} r={30} fill="#c9ccd6" {...st} /></g>)}
</g>);
const Bus: React.FC = () => (<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
	<Ciel />
	<rect y={720} width={1920} height={360} fill="#4fdc3c" /><line x1={0} y1={720} x2={1920} y2={720} {...st} />
	<g transform="translate(520 722)">
		<rect x={0} y={-400} width={980} height={400} fill="#ffe08a" {...st} />
		<rect x={-20} y={-430} width={1020} height={34} fill="#fff" {...st} />
		{[0, 1].map((r) => Array.from({length: 6}, (_, i) => i === 3 && r === 1 ? null : <g key={`${r}${i}`} transform={`translate(${70 + i * 160} ${-330 + r * 170})`}><rect width={70} height={104} fill="#9fe0ff" {...st} /><rect x={-26} y={-4} width={22} height={112} fill="#1e6fe0" {...st} /><rect x={74} y={-4} width={22} height={112} fill="#1e6fe0" {...st} /></g>))}
		<rect x={500} y={-150} width={110} height={150} fill="#1e6fe0" {...st} />
		<rect x={330} y={-236} width={450} height={64} rx={10} fill="#1e6fe0" {...st} />
		<text x={555} y={-190} textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight={900} fontSize={42} fill="#fff">COLLÈGE JULES VERNE</text>
	</g>
	<Arbre x={90} y={724} s={1.2} /><Arbre x={1690} y={724} s={1.4} />
	<rect y={850} width={1920} height={230} fill="#5b6472" /><line x1={0} y1={850} x2={1920} y2={850} {...st} />
	{[100, 620, 1140, 1660].map((x) => <rect key={x} x={x} y={952} width={260} height={14} fill="#fff" />)}
	<Car x={1180} y={470} rot={-4} s={0.92} />
	<Perso2D {...TOI} x={1080} y={990} s={0.92} yeux="blase" bouche="malin" pose={{brasG: 172, brasD: 12, jambeD: -12, jambeG: 14}} />
	<Perso2D {...ENZO} x={420} y={1010} s={0.92} yeux="choque" bouche="o" regard={[8, -4]} pose={{brasG: 30, brasD: 30}} />
</svg>);
const Chambre: React.FC = () => (<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
	<rect width={1920} height={1080} fill="#c9f08a" />
	{Array.from({length: 60}, (_, i) => <circle key={i} cx={(i % 12) * 170 + (Math.floor(i / 12) % 2) * 85 + 40} cy={Math.floor(i / 12) * 160 + 60} r={12} fill="#e6ffb8" />)}
	<rect y={800} width={1920} height={280} fill="#ff9d2e" /><rect y={790} width={1920} height={26} fill="#fff" {...st} />
	{[870, 950, 1030].map((y) => <line key={y} x1={0} y1={y} x2={1920} y2={y} stroke="#c96a12" strokeWidth={5} />)}
	<g transform="translate(330 300)"><rect x={-150} y={-100} width={300} height={200} fill="#ffcc00" {...st} /><text y={-16} textAnchor="middle" fontSize={64} fill="#3a2a8a">★ ★ ★</text><text y={56} textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight={900} fontSize={50} fill="#3a2a8a">CHAMPION</text></g>
	<g transform="translate(880 440)">
		<rect x={-150} y={-190} width={300} height={370} rx={26} fill="#e9dcc8" {...st} />
		<circle r={126} cy={-40} fill="#fffaf0" {...st} />
		{Array.from({length: 21}, (_, i) => {const a = (135 + i * 13.5) * Math.PI / 180, r1 = i % 5 === 0 ? 86 : 100; return <line key={i} x1={Math.cos(a) * r1} y1={-40 + Math.sin(a) * r1} x2={Math.cos(a) * 114} y2={-40 + Math.sin(a) * 114} stroke={i >= 15 ? "#ff2d2d" : ENCRE} strokeWidth={i % 5 === 0 ? 9 : 5} strokeLinecap="round" />;})}
		{[[1, 135], [50, 270], [100, 45]].map(([n, d]) => <text key={n} x={Math.cos(d * Math.PI / 180) * 62} y={-28 + Math.sin(d * Math.PI / 180) * 62} textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight={900} fontSize={30} fill={ENCRE}>{n}</text>)}
		<line x1={0} y1={-40} x2={76} y2={36} stroke="#ff2d2d" strokeWidth={14} strokeLinecap="round" />
		<circle r={30} cy={-40} fill="#3a3f4c" {...st} />
		<rect x={-84} y={112} width={168} height={52} rx={8} fill="#1c1b22" {...st} /><text y={152} textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight={900} fontSize={42} fill="#ff4a4a">100</text>
	</g>
	<Perso2D {...PAPY} x={600} y={900} s={0.86} yeux="content" bouche="sourire" pose={{brasG: 96, brasD: 8}} />
	<g transform="translate(1300 0)">
		<rect x={0} y={590} width={90} height={330} rx={16} fill="#d9853a" {...st} />
		<rect x={40} y={760} width={620} height={170} fill="#d9853a" {...st} />
		<rect x={40} y={700} width={620} height={80} rx={20} fill="#fff" {...st} />
		<rect x={240} y={682} width={420} height={70} rx={22} fill="#1e90ff" {...st} />
		<rect x={70} y={650} width={150} height={60} rx={26} fill="#fff" {...st} />
	</g>
	<Perso2D {...TOI} x={1640} y={900} s={0.86} miroir yeux="content" bouche="sourire" pose={{jambeD: 86, jambeG: 80, brasD: 16, brasG: -6}} />
</svg>);
export const Essais2D: React.FC = () => {
	const f = useCurrentFrame();
	return <AbsoluteFill>{f === 0 ? <Fiche /> : f === 1 ? <Bus /> : <Chambre />}</AbsoluteFill>;
};
