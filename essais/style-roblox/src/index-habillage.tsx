// Entrée de rendu réduite : démonstration de l'habillage « Costard blanc » (21/12/2026).
// Rendu : ../../node_modules/.bin/remotion render src/index-habillage.tsx DemoHabillage out/t4/cb01/habillage/demo.mp4 --concurrency=1
import React from "react";
import {Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {DemoHabillage, N_DEMO_HAB} from "./t4/DemoHabillage";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const RootHab: React.FC = () => <Composition id="DemoHabillage" component={DemoHabillage} width={1080} height={1920} fps={30} durationInFrames={N_DEMO_HAB} />;
registerRoot(RootHab);
