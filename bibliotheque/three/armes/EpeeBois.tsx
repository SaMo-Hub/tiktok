// Épée d'entraînement en bois (kit cubique t4), faite pour « Le Roi Démon » (Anime Cube, a52, 21/12/2026 : cours d'épée), réutilisable
// partout (cour d'escrime, chevalier enfant, jeu). Aucune dépendance à un fichier de chaîne : three + react seulement.
// Même repère que les épées du kit (`EpeeLumiere`) : en `objetD` d'un Perso4, `cadre: "main"`, la poignée traverse le poing.
import React, {useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const alea = (g: number) => {let s = (g * 9301 + 49297) % 233280; return () => {s = (s * 9301 + 49297) % 233280; return s / 233280;};};
const cacheM = new Map<string, THREE.Material>();
const memoM = (k: string, f: () => THREE.Material) => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m;};
/** Bois clair d'entraînement : fil long dans le sens de la lame (v), coups et entailles plus sombres. */
const matLame = (teinte: string) => memoM(`epee-bois-${teinte}`, () => {
	const c = document.createElement("canvas"); c.width = 64; c.height = 512; const g = c.getContext("2d")!, r = alea(teinte.length * 11);
	g.fillStyle = teinte; g.fillRect(0, 0, 64, 512);
	for (let i = 0; i < 40; i++) {const x = r() * 64; g.strokeStyle = r() < 0.5 ? `rgba(255,236,200,${0.08 + r() * 0.1})` : `rgba(60,30,10,${0.1 + r() * 0.14})`; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 16) g.lineTo(x + Math.sin(y * 0.02 + i) * 1.5, y); g.stroke();}
	for (let i = 0; i < 14; i++) {g.fillStyle = `rgba(50,24,8,${0.18 + r() * 0.2})`; g.fillRect(r() * 60, 60 + r() * 440, 3 + r() * 6, 1 + r() * 2);}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({map: t, roughness: 0.68});
});
const matCuir = (c: string) => memoM(`cuir-${c}`, () => {
	const cv = document.createElement("canvas"); cv.width = 32; cv.height = 128; const g = cv.getContext("2d")!;
	g.fillStyle = c; g.fillRect(0, 0, 32, 128); g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 3; for (let y = -32; y < 160; y += 12) {g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 14); g.stroke();}
	g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 1.5; for (let y = -30; y < 160; y += 12) {g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 14); g.stroke();}
	const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.8});
});
/** Lame à section losange effilée (le long de +y, de 0 à `l`, largeur `w`, épaisseur `e`, pointe arrondie). */
const geoLame = (l: number, w: number, e: number) => {
	const sh = new THREE.Shape(); const tip = l - w * 0.55;
	sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, tip); sh.quadraticCurveTo(-w / 2, l, 0, l); sh.quadraticCurveTo(w / 2, l, w / 2, tip); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0);
	const g = new THREE.ExtrudeGeometry(sh, {depth: e * 0.4, bevelEnabled: true, bevelThickness: e * 0.3, bevelSize: w * 0.12, bevelSegments: 1, curveSegments: 6});
	g.translate(0, 0, -e * 0.2);
	const uv = g.getAttribute("uv") as THREE.BufferAttribute, pos = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) / w + 0.5), pos.getY(i) / l);
	g.computeVertexNormals(); return g;
};

/** @brique armes — épée d'entraînement en bois clair (lame à section losange 1,7, garde droite, poignée gainée de cuir, pommeau rond) ; `cadre: "main"` (défaut, `objetD`/`objetG` d'un Perso4 : poignée dans le poing, garde à 0,55 de la paume ; `angle` 0 = lame perpendiculaire à l'avant-bras, 90 = dans son prolongement ; `roule` autour de la lame ; `tourne` = torsion du poignet), `cadre: "objet"` = origine à la garde, lame vers +y ; `s` = échelle (2 en main R6), `bois`, `cuir`, `entaille` = marques de coups */
export const EpeeBois: React.FC<{cadre?: "main" | "objet"; angle?: number; roule?: number; tourne?: number; s?: number; bois?: string; cuir?: string; p?: V3; r?: V3}> = ({cadre = "main", angle = 25, roule = 0, tourne = 0, s = 2, bois = "#c8965a", cuir = "#5a2a1a", p = [0, 0, 0], r = [0, 0, 0]}) => {
	const lame = useMemo(() => geoLame(1.7, 0.2, 0.09), []);
	const mL = matLame(bois), mF = matLame("#8a5a2e"), mC = matCuir(cuir);
	const corps = (
		<group>
			<mesh geometry={lame} material={mL} position={[0, 0.04, 0]} castShadow />
			<mesh material={mF} position={[0, 0, 0]} castShadow><boxGeometry args={[0.52, 0.08, 0.14]} /></mesh>
			{[-1, 1].map((c) => <mesh key={c} material={mF} position={[c * 0.27, 0, 0]}><sphereGeometry args={[0.065, 8, 6]} /></mesh>)}
			<mesh material={mC} position={[0, -0.25, 0]} castShadow><cylinderGeometry args={[0.055, 0.06, 0.42, 8]} /></mesh>
			<mesh material={mF} position={[0, -0.5, 0]} castShadow><sphereGeometry args={[0.09, 10, 8]} /></mesh>
		</group>
	);
	if (cadre === "objet") return <group position={p} rotation={r} scale={s}>{corps}</group>;
	return <group rotation={[0, rad(tourne), 0]}><group rotation={[rad(90 + angle), 0, 0]}><group rotation={[0, rad(roule), 0]}><group position={[0, 0.55, 0]} scale={s}>{corps}</group></group></group></group>;
};
