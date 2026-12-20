// LA GRANDE MAISON FAMILIALE VUE DE LA RUE (15/12/2026) — origine x = 1400, façade vers +z, rue au premier plan.
// Le quartier de Monde.tsx est posé décalé pour que la maison soit la dernière de la rangée (voisines à gauche, deux autres à droite, collines et nuages au fond).
// Repère : x = 0 au centre de la maison ; sol y = 0 ; façade principale à z = −14,5, porche à −12, jardin jusqu'au trottoir (z ≈ −1), chaussée de 4 à 20.
import React from "react";
import * as THREE from "three";
import {useCurrentFrame} from "remotion";
import {mat} from "../../moteur/Perso";
import {Plaque, matT} from "../../moteur/Lieux";
import {plusFonce, toile} from "../../moteur/Textures";
import {Arbre, Buisson, Haie, Maison, Poubelle, Quartier, Soleil, Velo, Voiture} from "../Monde";
import {ImageEssai, PlanEssai} from "../Essai";
import {Acteur} from "../Scene";
import {LINA2, MAMAN2, PAPA2, PAPY2, TOI2} from "../../plat/Troupe2D";
import {B, C, R, S, Sol, V3, alea, rad} from "./Outils";

export const MAISON_X = 1400;
const DECALE_QUARTIER = 148;    // abscisse de la maison dans le repère de Quartier
const ZM = -22;                 // centre de la maison en z
const MUR = "#f7e3b0", PIERRE = "#b3a891", TUILE = "#c8553d", BLANC = "#fbf7ee", PORTE = "#2f4fa8";

const tuiles = (rep: [number, number]) => toile("tuiles-grande-maison", 256, 256, (g) => {
	g.fillStyle = "#b94a35"; g.fillRect(0, 0, 256, 256);
	for (let r = 0; r < 8; r++) for (let c = -1; c < 8; c++) {
		const x = c * 32 + (r % 2) * 16, y = r * 32; g.fillStyle = ["#c8553d", "#d2603f", "#bf4d38"][(r + c + 9) % 3]; g.beginPath(); g.roundRect(x + 1, y + 1, 30, 38, [2, 2, 14, 14]); g.fill();
		g.strokeStyle = "rgba(60,20,10,0.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 2, y + 30); g.quadraticCurveTo(x + 16, y + 42, x + 30, y + 30); g.stroke();
	}
}, rep);
const brique = () => toile("brique-cheminee", 128, 128, (g) => {
	g.fillStyle = "#cdb9a2"; g.fillRect(0, 0, 128, 128);
	for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {g.fillStyle = ["#b8704f", "#a8603f", "#c47c58"][(r * 3 + c) % 3]; g.fillRect(c * 32 + (r % 2) * 16 - 16 + 2, r * 16 + 2, 28, 12);}
}, [1, 2]);
const panneauT = (vendu: boolean) => toile(`panneau-${vendu}`, 640, 420, (g) => {
	g.fillStyle = "#ffffff"; g.fillRect(0, 0, 640, 420); g.fillStyle = "#2f4fa8"; g.fillRect(0, 0, 640, 86);
	g.fillStyle = "#ffffff"; g.font = "900 54px Outfit, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("IMMO DUPONT", 320, 46);
	g.fillStyle = "#e8343a"; g.font = "900 108px Outfit, Arial Black, sans-serif"; g.fillText("À VENDRE", 320, 190, 600);
	g.fillStyle = "#1c1b22"; g.font = "900 46px Outfit, Arial Black, sans-serif"; g.fillText("MAISON DE FAMILLE · 6 PIÈCES", 320, 290, 600); g.fillText("01 23 45 67 89", 320, 352);
	if (vendu) {g.save(); g.translate(320, 215); g.rotate(-0.38); g.fillStyle = "#e8343a"; g.fillRect(-420, -64, 840, 128); g.fillStyle = "#ffffff"; g.font = "900 110px Outfit, Arial Black, sans-serif"; g.fillText("VENDU", 0, 6); g.restore();}
	g.strokeStyle = "#2f4fa8"; g.lineWidth = 10; g.strokeRect(5, 5, 630, 410);
});

// ---------------------------------------------------------------- éléments
const FenExt: React.FC<{p: V3; l?: number; hh?: number; volets?: string; boite?: boolean; rideau?: string}> = ({p, l = 3.2, hh = 3.2, volets, boite, rideau = "#ffffff"}) => (<group position={p}>
	<B p={[0, 0, 0.04]} s={[l + 0.7, hh + 0.7, 0.2]} c={BLANC} ombre={false} /><B p={[0, 0, 0.14]} s={[l, hh, 0.12]} c="#79bdf0" r={0.15} e={0.12} ombre={false} />
	<B p={[-l * 0.2, 0.1, 0.225]} s={[l * 0.46, hh * 0.8, 0.02]} c={rideau} ombre={false} /><B p={[l * 0.26, 0.1, 0.225]} s={[l * 0.3, hh * 0.8, 0.02]} c={plusFonce(rideau, 0.9)} ombre={false} />
	<B p={[0, 0, 0.3]} s={[0.14, hh, 0.06]} c={BLANC} ombre={false} /><B p={[0, 0.25, 0.3]} s={[l, 0.14, 0.06]} c={BLANC} ombre={false} />
	<B p={[-l * 0.28, hh * 0.18, 0.26]} s={[0.05, hh * 0.9, 0.02]} c="#ffffff" rot={[0, 0, 0.5]} ombre={false} />
	<B p={[0, -hh / 2 - 0.4, 0.3]} s={[l + 1.0, 0.24, 0.7]} c="#e8e2d2" />
	{volets && [-1, 1].map((k) => <group key={k} position={[k * (l / 2 + 0.78), 0, 0.14]}><B p={[0, 0, 0]} s={[1.1, hh + 0.5, 0.14]} c={volets} />{Array.from({length: 7}, (_, i) => <B key={i} p={[0, -hh / 2 + 0.2 + i * (hh / 6.4), 0.08]} s={[0.9, 0.07, 0.04]} c="#00000030" ombre={false} />)}</group>)}
	{boite && <group position={[0, -hh / 2 - 0.65, 0.6]}><R p={[0, 0, 0]} s={[l + 0.4, 0.55, 0.7]} c="#b0603a" a={0.08} />{Array.from({length: 7}, (_, i) => <S key={i} p={[-l / 2 + 0.2 + i * (l - 0.4) / 6, 0.45 + (i % 2) * 0.1, 0.05]} r={0.26} c={["#ff5c8a", "#ffd23a", "#ff8a2a", "#ffffff"][i % 4]} />)}<R p={[0, 0.3, -0.05]} s={[l + 0.3, 0.4, 0.5]} c="#3f9f3a" a={0.15} /></group>}
</group>);
const Lanterne: React.FC<{p: V3}> = ({p}) => (<group position={p}><R p={[0, 0, 0.08]} s={[0.4, 0.7, 0.16]} c="#2a2a30" a={0.05} /><B p={[0, 0, 0.26]} s={[0.32, 0.55, 0.2]} c="#fff2a8" e={1.4} ombre={false} /><B p={[0, 0.36, 0.26]} s={[0.46, 0.08, 0.28]} c="#2a2a30" /></group>);
const Pot: React.FC<{p: V3; s?: number; c?: string; rond?: boolean}> = ({p, s = 1, c = "#c0643c", rond}) => (<group position={p} scale={s}>
	<C p={[0, 0.5, 0]} r={0.65} rb={0.45} h={1.0} c={c} n={14} /><C p={[0, 1.0, 0]} r={0.7} h={0.14} c={plusFonce(c, 0.88)} n={14} />
	{rond ? <><C p={[0, 1.5, 0]} r={0.05} h={1.0} c="#6a4a2a" n={5} /><S p={[0, 2.4, 0]} r={0.85} c="#2f8f36" /></> : [[0, 1.4, 0, 0.55, "#3f9f3a"], [0.35, 1.25, 0.2, 0.4, "#2f8f36"], [-0.4, 1.3, -0.1, 0.4, "#4db045"], [0.1, 1.75, 0, 0.3, "#ff5c8a"], [-0.3, 1.6, 0.3, 0.26, "#ffd23a"], [0.4, 1.55, -0.2, 0.26, "#ffffff"]].map(([x, y, z, r, cc], i) => <S key={i} p={[x as number, y as number, z as number]} r={r as number} c={cc as string} />)}
</group>);
const Plate: React.FC<{p: V3; l: number}> = ({p, l}) => (<group position={p}>
	<R p={[0, 0.2, 0]} s={[l, 0.4, 1.7]} c="#7a5236" a={0.12} /><R p={[0, 0.45, 0]} s={[l - 0.2, 0.12, 1.5]} c="#4a2f1e" a={0.05} />
	{Array.from({length: Math.round(l * 1.5)}, (_, i) => {const x = -l / 2 + 0.5 + i * (l - 1) / (Math.round(l * 1.5) - 1);
		return <group key={i} position={[x, 0.5, (alea(i, 3) - 0.5) * 0.7]}><S p={[0, 0.35, 0]} r={0.5} c={["#3f9f3a", "#2f8f36", "#4db045"][i % 3]} s={[1.2, 0.75, 1]} />
			{[[0, 0.95, 0.1], [0.34, 0.75, 0.25], [-0.3, 0.8, 0.2]].map(([fx, fy, fz], j) => <S key={j} p={[fx, fy, fz]} r={0.19} c={["#ff5c8a", "#ffd23a", "#ffffff", "#ff8a2a", "#b06cff", "#e8343a"][(i + j * 2) % 6]} rug={0.7} />)}</group>;})}
</group>);
const Pan: React.FC<{p: V3; s: [number, number, number]; rot: V3}> = ({p, s, rot}) => (<group position={p} rotation={rot}>
	<R p={[0, 0, 0]} s={s} c="#8a3a28" a={0.05} r={0.9} /><mesh position={[0, s[1] / 2 + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={matT(`tuile-${Math.round(s[0])}-${Math.round(s[2])}`, tuiles([Math.round(s[0] / 3.2), Math.round(s[2] / 3.2)]), 0.85)} receiveShadow><planeGeometry args={[s[0], s[2]]} /></mesh>
</group>);
const pignonGeo = (l: number, hh: number, ep: number) => new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-l / 2, 0), new THREE.Vector2(l / 2, 0), new THREE.Vector2(0, hh)]), {depth: ep, bevelEnabled: false});
const Pignon: React.FC<{p: V3; ry?: number; l: number; hh: number; c: string}> = ({p, ry = 0, l, hh, c}) => <mesh position={p} rotation={[0, rad(ry), 0]} geometry={React.useMemo(() => pignonGeo(l, hh, 0.4), [l, hh])} material={mat(c, 0.95)} castShadow receiveShadow />;
const Brique: React.FC<{p: V3}> = ({p}) => (<group position={p}>
	<mesh position={[0, 2.75, 0]} material={matT("brique-mat", brique(), 0.9)} castShadow><boxGeometry args={[1.9, 5.5, 1.9]} /></mesh><B p={[0, 5.6, 0]} s={[2.4, 0.4, 2.4]} c="#cfc6b4" /><B p={[0.5, 5.9, 0.2]} s={[0.7, 0.3, 0.7]} c="#2a2a30" />
</group>);
const Panneau: React.FC<{p: V3; vendu?: boolean}> = ({p, vendu}) => (<group position={p}>
	{[-1.5, 1.5].map((x) => <C key={x} p={[x, 2.2, 0]} r={0.12} h={4.4} c="#8a5a34" n={8} />)}
	<B p={[0, 4.3, 0]} s={[3.5, 0.16, 0.16]} c="#8a5a34" />
	{[-1.3, 1.3].map((x) => <C key={x} p={[x, 4.05, 0.1]} r={0.04} h={0.5} c="#2a2a30" n={4} />)}
	<Plaque pos={[0, 3.1, 0.1]} l={3.4} h={2.2} tex={panneauT(!!vendu)} cle={`panneau-${vendu}`} ep={0.12} />
	<B p={[0, 3.1, 0.0]} s={[3.5, 2.3, 0.06]} c="#8a5a34" />
</group>);
const Gnome: React.FC<{p: V3; rot?: number}> = ({p, rot = 0}) => (<group position={p} rotation={[0, rad(rot), 0]}>
	<C p={[0, 0.4, 0]} r={0.3} rb={0.36} h={0.8} c="#3f6fd0" n={10} /><S p={[0, 1.0, 0]} r={0.28} c="#ffe0c2" /><C p={[0, 1.55, 0]} r={0.02} rb={0.3} h={0.8} c="#e8343a" n={10} /><B p={[0, 0.9, 0.22]} s={[0.4, 0.3, 0.1]} c="#ffffff" ombre={false} />
</group>);

// ---------------------------------------------------------------- la maison
const GrandeMaison: React.FC = () => {
	const W = 26, Dp = 15, HM = 11.2, ZF = Dp / 2;   // façade principale à z = +7,5 (dans le repère de la maison)
	return (<group position={[0, 0, ZM]}>
		<B p={[0, 0.5, 0]} s={[W + 0.5, 1.0, Dp + 0.5]} c={PIERRE} r={0.95} /><B p={[0, HM / 2 + 0.5, 0]} s={[W, HM - 1.0, Dp]} c={MUR} r={0.95} />
		<B p={[0, 5.6, 0]} s={[W + 0.4, 0.34, Dp + 0.4]} c={BLANC} />
		{[-1, 1].map((k) => <group key={k}>{Array.from({length: 9}, (_, i) => <B key={i} p={[k * (W / 2 - (i % 2 ? 0.5 : 0.25)), 1.4 + i * 1.2, ZF + 0.03]} s={[i % 2 ? 1.0 : 0.5, 1.0, 0.1]} c={BLANC} ombre={false} />)}</group>)}
		{/* toit principal : deux pans, faîtage, pignons, avant-toit, gouttière */}
		<Pan p={[0, 13.55, 4.45]} s={[29.2, 0.35, 11.3]} rot={[rad(37.8), 0, 0]} /><Pan p={[0, 13.55, -4.45]} s={[29.2, 0.35, 11.3]} rot={[-rad(37.8), 0, 0]} />
		<C p={[0, 17.15, 0]} r={0.3} h={29.4} c="#8a3a28" rot={[0, 0, Math.PI / 2]} n={8} />
		{[-1, 1].map((k) => <group key={k}><Pignon p={[k > 0 ? 13.0 : -13.4, 11.2, 0]} ry={90} l={15} hh={5.8} c={MUR} /><Pignon p={[k > 0 ? 13.0 : -13.4, 11.2, 0]} ry={90} l={0.01} hh={0.01} c={MUR} />
			<C p={[k * 14.5, 10.2, 0]} r={0.14} h={17.8} c="#e8e2d2" rot={[Math.PI / 2, 0, 0]} n={8} /></group>)}
		<B p={[0, 10.05, ZF + 1.6]} s={[29.2, 0.4, 0.22]} c={BLANC} /><C p={[0, 9.8, ZF + 1.9]} r={0.13} h={29} c="#9aa0ae" rot={[0, 0, Math.PI / 2]} n={8} />
		<Brique p={[-8.2, 14.3, -1.5]} /><Brique p={[8.4, 14.3, -1.5]} />
		{/* avant-corps central : étage, pignon, œil-de-bœuf, porche à colonnes, perron */}
		<B p={[0, HM / 2 + 0.5, ZF + 1.3]} s={[10, HM - 1.0, 2.6]} c={MUR} r={0.95} /><B p={[0, 0.5, ZF + 1.3]} s={[10.4, 1.0, 3.0]} c={PIERRE} /><B p={[0, 5.6, ZF + 1.3]} s={[10.4, 0.34, 3.0]} c={BLANC} />
		<Pan p={[3.1, 13.17, 10.3 - ZF + ZF - 3.9 + 0]} s={[8.4, 0.3, 9.6]} rot={[0, 0, -rad(41.8)]} /><Pan p={[-3.1, 13.17, 10.3 - ZF + ZF - 3.9 + 0]} s={[8.4, 0.3, 9.6]} rot={[0, 0, rad(41.8)]} />
		<Pignon p={[0, 11.2, ZF + 2.4]} l={10} hh={4.7} c={MUR} />
		<group position={[0, 13.4, ZF + 2.9]}><C p={[0, 0, 0]} r={1.0} h={0.2} c={BLANC} rot={[Math.PI / 2, 0, 0]} n={28} /><C p={[0, 0, 0.06]} r={0.78} h={0.2} c="#79bdf0" rot={[Math.PI / 2, 0, 0]} n={28} e={0.15} /><B p={[0, 0, 0.18]} s={[0.1, 1.6, 0.05]} c={BLANC} ombre={false} /><B p={[0, 0, 0.18]} s={[1.6, 0.1, 0.05]} c={BLANC} ombre={false} /></group>
		<FenExt p={[0, 8.4, ZF + 2.6]} l={4.4} hh={3.0} volets={undefined} boite rideau="#ffd2e0" />
		{/* le porche */}
		<R p={[0, 5.0, ZF + 4.6]} s={[6.6, 0.36, 4.4]} c={BLANC} a={0.06} /><Pan p={[0, 5.55, ZF + 4.6]} s={[6.9, 0.2, 4.6]} rot={[rad(-6), 0, 0]} />
		{[-3, 3].map((x) => <group key={x}><C p={[x, 2.45, ZF + 6.4]} r={0.26} h={4.9} c={BLANC} n={14} /><C p={[x, 0.2, ZF + 6.4]} r={0.4} h={0.4} c="#e8e2d2" n={14} /><C p={[x, 4.8, ZF + 6.4]} r={0.38} h={0.3} c="#e8e2d2" n={14} /></group>)}
		<R p={[0, 0.2, ZF + 4.6]} s={[7.0, 0.4, 5.0]} c="#d9d3c4" a={0.05} /><R p={[0, 0.1, ZF + 7.8]} s={[5.4, 0.2, 1.4]} c="#cfc8b8" a={0.04} /><R p={[0, 0.2, ZF + 7.2]} s={[6.2, 0.2, 1.4]} c="#d9d3c4" a={0.04} />
		<B p={[0, 0.5, ZF + 6.4]} s={[0.1, 0.1, 0.1]} c={BLANC} ombre={false} /><B p={[-3.4, 1.4, ZF + 6.0]} s={[0.12, 0.9, 3.8]} c={BLANC} /><B p={[3.4, 1.4, ZF + 6.0]} s={[0.12, 0.9, 3.8]} c={BLANC} />
		{/* la porte d'entrée (4 × 1,9 doublée : porte à deux battants vitrés), encadrement, lanternes, tapis, numéro */}
		<B p={[0, 2.5, ZF + 2.62]} s={[3.8, 4.6, 0.2]} c={BLANC} ombre={false} /><R p={[0, 2.35, ZF + 2.75]} s={[2.6, 4.3, 0.22]} c={PORTE} a={0.06} r={0.55} />
		{[-1, 1].map((k) => <group key={k}><B p={[k * 0.62, 3.2, ZF + 2.88]} s={[0.9, 1.3, 0.04]} c="#bfe2f7" r={0.25} ombre={false} /><B p={[k * 0.62, 1.55, ZF + 2.88]} s={[1.0, 1.5, 0.04]} c="#1d3a80" ombre={false} /><S p={[k * 0.22, 2.0, ZF + 2.96]} r={0.11} c="#ffd23a" rug={0.3} /></group>)}
		<B p={[0, 3.2, ZF + 2.9]} s={[0.05, 1.3, 0.03]} c={BLANC} ombre={false} /><C p={[0, 3.9, ZF + 2.92]} r={0.18} h={0.05} c="#d9b44a" rot={[Math.PI / 2, 0, 0]} n={14} />
		<Plaque pos={[1.8, 3.0, ZF + 2.74]} l={0.7} h={0.7} tex={toile("numero-12", 128, 128, (g) => {g.fillStyle = "#fffdf4"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#2f4fa8"; g.font = "900 88px Outfit, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("12", 64, 70);})} cle="num12" ep={0.05} />
		<Lanterne p={[-2.5, 3.6, ZF + 2.72]} /><Lanterne p={[-2.5 + 5, 3.6, ZF + 2.72]} />
		<R p={[0, 0.46, ZF + 6.0]} s={[2.4, 0.06, 1.4]} c="#7a4a2a" a={0.03} r={1} />
		<Pot p={[-2.5, 0.4, ZF + 5.6]} rond s={1.0} c="#c0643c" /><Pot p={[2.5, 0.4, ZF + 5.6]} rond s={1.0} c="#c0643c" />
		<Pot p={[-6.0, 0.4, ZF + 3.1]} s={1.1} /><Pot p={[6.0, 0.4, ZF + 3.1]} s={1.1} c="#2f6fb8" />
		{/* fenêtres, volets, jardinières */}
		{[-1, 1].map((k, i) => <group key={k}>
			<FenExt p={[k * 9.0, 3.6, ZF]} volets={["#2f6fb8", "#3f8f5a"][i]} boite={i === 0} rideau={["#ffffff", "#ffe9b8"][i]} /><FenExt p={[k * 9.0, 8.4, ZF]} volets={["#2f6fb8", "#3f8f5a"][i]} hh={2.8} rideau={["#ffd6e2", "#ffffff"][i]} boite />
			<FenExt p={[k * 13.04, 3.6, 0]} l={2.4} hh={2.8} rideau="#ffffff" /><FenExt p={[k * 13.04, 8.4, 0]} l={2.4} hh={2.6} rideau="#ffe9b8" />
		</group>).map((g, i) => i === 0 ? <group key="g0">{g}</group> : <group key="g1">{g}</group>)}
		{/* bandeaux de pierre sous les fenêtres et chaînage des angles */}
		{[-1, 1].map((k) => <B key={k} p={[k * 9, 5.5, ZF + 0.08]} s={[8.2, 0.14, 0.12]} c="#e3cfa2" ombre={false} />)}
		{/* le garage, à droite : porte sectionnelle, hublots, auvent */}
		<B p={[17.5, 3.2, 0.5]} s={[9, 6.4, 13]} c="#f1e6c4" r={0.95} /><B p={[17.5, 0.35, 0.5]} s={[9.3, 0.7, 13.3]} c={PIERRE} />
		<Pan p={[19.6, 7.4, 0.5]} s={[5.4, 0.3, 14.6]} rot={[0, 0, -rad(28.7)]} /><Pan p={[15.4, 7.4, 0.5]} s={[5.4, 0.3, 14.6]} rot={[0, 0, rad(28.7)]} />
		<Pignon p={[17.5, 6.4, 7.0]} l={9} hh={2.6} c="#f1e6c4" /><B p={[17.5, 3.0, 7.04]} s={[6.9, 5.4, 0.12]} c={BLANC} />
		{[0, 1, 2, 3].map((i) => <B key={i} p={[17.5, 0.9 + i * 1.28, 7.14]} s={[6.5, 1.15, 0.08]} c={i === 3 ? "#e8e2d2" : "#f4f1ea"} />)}
		{[-2.4, -0.8, 0.8, 2.4].map((x) => <B key={x} p={[17.5 + x, 5.05, 7.2]} s={[1.3, 0.55, 0.04]} c="#79bdf0" r={0.2} e={0.1} ombre={false} />)}
		<B p={[17.5, 0.3, 7.18]} s={[6.6, 0.12, 0.1]} c="#2a2a30" /><Lanterne p={[22.4, 3.8, 7.0]} />
		<B p={[22.6, 3.0, 4.0]} s={[0.3, 4.2, 0.3]} c={BLANC} ombre={false} />
		<R p={[13.4, 3.2, -0.5]} s={[0.1, 2.2, 0.1]} c="#8a8f9a" a={0.02} />
	</group>);
};

/** La grande maison : façade, porche, garage, jardin (haies, massifs, chemin dallé, arbres, boîte aux lettres, vélo, voiture, gnome), panneau d'agence, voisinage. */
export const MaisonFamille: React.FC<{panneau?: "aucun" | "avendre" | "vendu"}> = ({panneau = "aucun"}) => (
	<group position={[MAISON_X, 0, 0]}>
		<Soleil cible={[0, 0, -12]} />
		<group position={[-DECALE_QUARTIER, 0, 0]}><Quartier /></group>
		<GrandeMaison />
		{/* voisines à droite et fond de rue */}
		<Maison p={[46, 0, -17.5]} i={2} /><Maison p={[74, 0, -17.5]} i={5} l={17} /><Arbre p={[60, 0, -3.4]} s={1.2} /><Arbre p={[88, 0, -3.2]} s={1.1} rond />
		<Haie p={[46, 0, -0.8]} l={22} hh={1.6} /><Haie p={[74, 0, -0.8]} l={22} hh={1.6} />
		{/* allée (du garage au trottoir) et chemin dallé (du perron au portillon) */}
		<Sol p={[17.5, 0.035, -8.0]} s={[8.4, 14]} c="#b9bcc4" /><Sol p={[17.5, 0.04, -8.0]} s={[0.12, 14]} c="#9a9ea8" />{[-13, -10, -7, -4].map((z) => <Sol key={z} p={[17.5, 0.04, z]} s={[8.4, 0.1]} c="#a8acb6" />)}
		{Array.from({length: 6}, (_, i) => <R key={i} p={[Math.sin(i * 0.9) * 0.4, 0.06, -5.4 + i * 0.9]} s={[2.3 - (i % 2) * 0.3, 0.12, 0.7]} c={i % 2 ? "#d9d3c4" : "#cfc8b8"} a={0.05} rot={[0, (i - 2) * 0.03, 0]} />)}
		{/* haies de façade, piliers et lanternes du portillon, haie de côté */}
		<Haie p={[-16.5, 0, -0.8]} l={27} hh={1.6} /><Haie p={[8.0, 0, -0.8]} l={10} hh={1.6} /><Haie p={[28.5, 0, -0.8]} l={13} hh={1.6} /><Haie p={[-30, 0, -9]} l={16} rot={Math.PI / 2} hh={1.6} />
		{[-1.9, 1.9].map((x) => <group key={x}><R p={[x, 1.1, -0.8]} s={[0.9, 2.2, 0.9]} c="#d9d3c4" a={0.08} /><R p={[x, 2.3, -0.8]} s={[1.2, 0.22, 1.2]} c="#cfc8b8" a={0.05} /><S p={[x, 2.7, -0.8]} r={0.26} c="#fff2a8" e={0.5} /></group>)}
		{/* massifs fleuris le long de la façade et dans le jardin */}
		<Plate p={[-9.0, 0, -13.6]} l={6.5} /><Plate p={[9.0, 0, -13.6]} l={6.5} /><Plate p={[-17.5, 0, -8.5]} l={6} /><Plate p={[-8.5, 0, -3.3]} l={7} /><Plate p={[8.5, 0, -3.3]} l={6} />
		<Buisson p={[-12.6, 0, -13.2]} s={1.2} fleurs="#ff5c8a" /><Buisson p={[12.6, 0, -13.2]} s={1.1} /><Buisson p={[-4.2, 0, -12.6]} s={0.9} /><Buisson p={[4.2, 0, -12.6]} s={0.9} fleurs="#ffd23a" />
		{/* arbres : un grand à gauche, un à droite du garage, un jeune devant, un au fond */}
		<Arbre p={[-21.0, 0, -6.0]} s={1.35} rond /><Arbre p={[27.0, 0, -9.0]} s={1.4} /><Arbre p={[-12.5, 0, -4.4]} s={0.8} /><Arbre p={[-27.0, 0, -15.0]} s={1.3} />
		{/* dans l'allée : la voiture ; contre le mur : le vélo ; poubelles, boîte aux lettres, gnome, lampes de jardin */}
		<group position={[17.5, 0, -6.0]} scale={0.9}><Voiture p={[0, 0, 0]} c="#e8343a" rot={Math.PI / 2} /></group>
		<Velo p={[-10.8, 0, -9.6]} c="#2fb7a6" rot={0.15} /><Poubelle p={[24.4, 0, -4.0]} /><Poubelle p={[25.6, 0, -4.2]} />
		<group position={[3.4, 0, -1.4]} scale={0.78}><C p={[0, 1.0, 0]} r={0.1} h={2.0} c="#8a8f9a" n={6} /><R p={[0, 2.2, 0]} s={[1.0, 0.8, 1.3]} c="#e8343a" a={0.14} /><B p={[0, 2.2, 0.68]} s={[0.7, 0.1, 0.04]} c="#1c1b22" ombre={false} /></group>
		<group position={[-3.6, 0, -4.8]} scale={0.5}><Gnome p={[0, 0, 0]} rot={20} /></group>
		{[[-2.2, -5.6], [2.2, -4.2], [-2.2, -2.8], [2.2, -1.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><C p={[0, 0.6, 0]} r={0.07} h={1.2} c="#3a4152" n={6} /><S p={[0, 1.35, 0]} r={0.26} c="#fff2a8" e={0.8} ombre={false} /></group>)}
		{/* le panneau d'agence, sur la pelouse à gauche du chemin */}
		{panneau !== "aucun" && <Panneau p={[-7.0, 0, -2.6]} vendu={panneau === "vendu"} />}
		<pointLight color="#ffe3b0" intensity={14} distance={16} decay={1.6} position={[0, 4.0, -9.0]} />
	</group>
);

// ---------------------------------------------------------------- plans d'essai
const PEAU = "#ffe0c2";
const act = (nom: string, tenue: object, pos: V3, o: Partial<Acteur> = {}): Acteur => ({nom, ...(tenue as any), peau: PEAU, pos, ...o} as Acteur);
const CROISES = {brasDevant: [-22, 84] as [number, number], brasFond: [22, -84] as [number, number]}, HANCHES = {brasDevant: [-42, 58] as [number, number], brasFond: [40, -50] as [number, number]};
const X = MAISON_X;
export const PLANS_EXTERIEUR: PlanEssai[] = [
	{cam: {pos: [X + 1, 3.4, 27], vise: [X + 4, 5.2, -14], fov: 36, avance: 0.04}, decor: () => <MaisonFamille panneau="avendre" />,
		acteurs: () => [act("papa", PAPA2, [X - 3.4, 0, 3.0], {tour: 0.5, yeux: "ouvert", bouche: "sourire", pose: HANCHES}), act("toi", TOI2, [X + 0.2, 0, 3.6], {tour: 0.5, gauche: true, yeux: "blase", bouche: "ligne", pose: CROISES}), act("lina", LINA2, [X + 3.0, 0, 4.0], {tour: 0.4, gauche: true, yeux: "ouvert", bouche: "o", pose: {}})]},
	{cam: {pos: [X - 3.5, 2.3, 15], vise: [X - 4.5, 3.6, -8], fov: 38, avance: 0.04}, decor: () => <MaisonFamille panneau="vendu" />,
		acteurs: () => [act("toi", TOI2, [X - 3.6, 0, 3.0], {tour: 0.5, yeux: "triste", bouche: "triste", pose: {}}), act("papy", PAPY2, [X - 0.6, 0, 2.4], {tour: 0.6, gauche: true, yeux: "blase", bouche: "ligne", pose: CROISES}), act("maman", MAMAN2, [X - 9.0, 0, 2.2], {tour: 0.5, yeux: "ouvert", bouche: "ligne", pose: HANCHES})]},
];
export const EssaiExterieur: React.FC = () => <ImageEssai plan={PLANS_EXTERIEUR[useCurrentFrame()]} t={1.3} />;
