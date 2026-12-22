// Planche de compositions v2, scènes S9 à S13 (a52, 22/12/2026) : une image par instant clé de RoiDemon2S2, sans étiquette (elle est posée par outils/planche_story_v2_s2.py).
//   remotion render src/index-a52-s2.tsx StoryS2 out/t4/roi-demon/story-v2/s2seq --sequence --image-format=jpeg --concurrency=1 --log=verbose   (la liste des images est écrite dans le journal : « IMGS2 »)
import React from "react";
import {Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {StoryRoiDemon2, imagesCles} from "./t4/RoiDemon2";
import {PLANS_S2} from "./t4/RoiDemon2S2";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const NOMS = new Set(PLANS_S2.map((p) => p.n));
const IM = imagesCles().filter((i) => NOMS.has(i.n));
console.log("IMGS2 " + JSON.stringify(IM));
const liste = IM.map((i) => [i.n, i.t] as [string, number]);
const Racine: React.FC = () => (
	<Composition id="StoryS2" component={StoryRoiDemon2} width={1080} height={1920} fps={30} durationInFrames={Math.max(liste.length, 2)} defaultProps={{liste, sans: true}} />
);
registerRoot(Racine);
