// Export d'un lieu t4 en GLB vers Blender (lumière cuite, voir Cuisson4.tsx). Rendu : remotion render src/index.ts ExportLieu4
// out/t4/export.png --props='{"lieu":"chaumiere"}' --frames=0 --image-format=png, avec outils/cuisson/serveur.py lancé.
import React, {useEffect} from "react";
import {AbsoluteFill, continueRender, delayRender, getInputProps} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {GLTFExporter} from "three/examples/jsm/exporters/GLTFExporter.js";
import {LIEUX, NomLieu} from "./Decors4";

// ---------------------------------------------------------------- export vers Blender
const Exporter: React.FC<{lieu: NomLieu}> = ({lieu}) => {
	const {scene} = useThree();
	useEffect(() => {
		const h = delayRender("export glb");
		setTimeout(() => {
			scene.updateMatrixWorld(true);
			// ce que glTF ne sait pas écrire (sprites, points, rayons additifs) est caché le temps de l'export
			const caches: THREE.Object3D[] = [];
			scene.traverse((o) => {
				const sm = (o as THREE.Mesh).material as THREE.Material | undefined;
				if ((o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints || (sm && (sm as THREE.ShaderMaterial).isShaderMaterial)) {if (o.visible) {o.visible = false; caches.push(o);}}
			});
			new GLTFExporter().parse(scene, async (res) => {
				for (const o of caches) o.visible = true;
				try {await fetch(`http://127.0.0.1:8765/${lieu}.glb`, {method: "POST", body: res as ArrayBuffer});} catch (e) {console.error("envoi glb", e);}
				continueRender(h);
			}, (e) => {console.error(e); continueRender(h);}, {binary: true, onlyVisible: true, maxTextureSize: 1024});
		}, 300);
	}, [scene, lieu]);
	return null;
};
export const ExportLieu4: React.FC = () => {
	const lieu = ((getInputProps() as {lieu?: NomLieu}).lieu ?? "chaumiere") as NomLieu, L = LIEUX[lieu];
	const s = (L.ecl.soleil ?? {}) as {c?: string; i?: number; dir?: [number, number, number]};
	const dir = s.dir ?? [-8, 14, 10];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={540} height={960} dpr={1}>
				<L.Comp t={1.3} />
				{(s.i ?? 0) > 0 && <directionalLight name="soleil" position={[dir[0] * 4, dir[1] * 4, dir[2] * 4]} color={s.c ?? "#ffffff"} intensity={s.i} />}
				<Exporter lieu={lieu} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
