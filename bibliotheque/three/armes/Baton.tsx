// Bâton d'entraînement en bois (kit cubique t4), fait pour « La main vide » (Anime Cube, a54, 22/12/2026 : entraînement sur le toit),
// réutilisable partout (arts martiaux, berger, vieux maître, bâton de marche). Aucune dépendance à un fichier de chaîne.
// Même repère que les épées du kit (`EpeeBois`, `EpeeLumiere`) : en `objetD`/`objetG` d'un Perso4, `cadre: "main"`, le bâton traverse le poing.
import React from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const alea = (g: number) => {let s = (g * 9301 + 49297) % 233280; return () => {s = (s * 9301 + 49297) % 233280; return s / 233280;};};
const cacheM = new Map<string, THREE.Material>();
const memoM = (k: string, f: () => THREE.Material) => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m;};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
/** Bois patiné : fil long, nœuds, zones polies par les mains plus claires. */
const matBois = (teinte: string) => memoM(`baton-bois-${teinte}`, () => {
	const c = document.createElement("canvas"); c.width = 64; c.height = 1024; const g = c.getContext("2d")!, r = alea(teinte.length * 17 + 3);
	g.fillStyle = teinte; g.fillRect(0, 0, 64, 1024);
	for (let i = 0; i < 46; i++) {const x = r() * 64; g.strokeStyle = r() < 0.5 ? `rgba(255,236,200,${0.07 + r() * 0.1})` : `rgba(50,24,8,${0.1 + r() * 0.16})`; g.lineWidth = 0.6 + r() * 1.6; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 1024; y += 16) g.lineTo(x + Math.sin(y * 0.015 + i) * 1.8, y); g.stroke();}
	for (let i = 0; i < 5; i++) {const y = 80 + r() * 860, x = 10 + r() * 44; g.fillStyle = "rgba(48,22,8,0.55)"; g.beginPath(); g.ellipse(x, y, 4, 9, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(48,22,8,0.25)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 7, 16, 0, 0, 7); g.stroke();}
	for (let i = 0; i < 18; i++) {g.fillStyle = `rgba(40,20,6,${0.14 + r() * 0.2})`; g.fillRect(r() * 60, r() * 1024, 2 + r() * 6, 1 + r() * 2);}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({map: t, roughness: 0.62});
});
const matBande = (c0: string) => memoM(`baton-bande-${c0}`, () => {
	const cv = document.createElement("canvas"); cv.width = 32; cv.height = 128; const g = cv.getContext("2d")!;
	g.fillStyle = c0; g.fillRect(0, 0, 32, 128); g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 3; for (let y = -32; y < 160; y += 11) {g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 12); g.stroke();}
	g.strokeStyle = "rgba(255,255,255,0.14)"; g.lineWidth = 1.5; for (let y = -29; y < 160; y += 11) {g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 12); g.stroke();}
	const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.85});
});

/** @brique armes — bâton d'entraînement en bois patiné (fût légèrement renflé à 8 pans adoucis, bouts arrondis, bandes de tissu aux deux bouts et à la prise) ; `cadre: "main"` (défaut, `objetD`/`objetG` d'un Perso4 : le bâton traverse le poing ; `angle` 0 = perpendiculaire à l'avant-bras, 90 = dans son prolongement ; `roule`, `tourne` comme `EpeeBois`), `cadre: "objet"` = origine au milieu, bâton le long de +y ; `l` = longueur (2,3 → 4,6 à `s` 2, à hauteur d'épaule d'un R6), `prise` 0…1 = point tenu, `s` = échelle (2 en main R6), `bois`, `bande` (couleur des bandes, null = sans) */
export const Baton: React.FC<{cadre?: "main" | "objet"; angle?: number; roule?: number; tourne?: number; s?: number; l?: number; prise?: number; bois?: string; bande?: string | null; p?: V3; r?: V3}> = ({cadre = "main", angle = 0, roule = 0, tourne = 0, s = 2, l = 2.3, prise = 0.35, bois = "#9a6a3a", bande = "#e8dcc0", p = [0, 0, 0], r = [0, 0, 0]}) => {
	const fut = memoG(`baton-fut-${l}`, () => {
		const pts: THREE.Vector2[] = []; const R = 0.075, n = 18;
		for (let i = 0; i <= n; i++) {const u = i / n; pts.push(new THREE.Vector2(R * (0.92 + 0.1 * Math.sin(u * Math.PI)), u * l));}
		pts.unshift(new THREE.Vector2(0, -0.02), new THREE.Vector2(R * 0.7, 0)); pts.push(new THREE.Vector2(R * 0.7, l), new THREE.Vector2(0, l + 0.02));
		const g = new THREE.LatheGeometry(pts, 8); g.translate(0, -l / 2, 0); return g;
	});
	const anneau = memoG("baton-anneau", () => new THREE.CylinderGeometry(0.088, 0.088, 0.16, 8));
	const corps = (
		<group>
			<mesh geometry={fut} material={matBois(bois)} castShadow receiveShadow />
			{bande && [-l / 2 + 0.14, -l / 2 + 0.34, l / 2 - 0.14, l / 2 - 0.34].map((y, i) => <mesh key={i} geometry={anneau} material={matBande(bande)} position={[0, y, 0]} castShadow />)}
			{bande && <mesh geometry={anneau} material={matBande(bande)} position={[0, (prise - 0.5) * l, 0]} scale={[1, 2.2, 1]} castShadow />}
		</group>
	);
	if (cadre === "objet") return <group position={p} rotation={r} scale={s}>{corps}</group>;
	// la prise (point `prise` du fût) tombe au milieu du poing, 0,28 au-dessus de la paume, comme la poignée d'EpeeBois
	return <group rotation={[0, rad(tourne), 0]}><group rotation={[rad(90 + angle), 0, 0]}><group rotation={[0, rad(roule), 0]}><group position={[0, 0.28 - (prise - 0.5) * l * s, 0]} scale={s}>{corps}</group></group></group></group>;
};
