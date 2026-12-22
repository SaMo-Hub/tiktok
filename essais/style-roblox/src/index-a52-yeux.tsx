// Entrée de rendu réduite : planche des variantes d'yeux du « Roi Démon » (a52, 21/12/2026), voir src/t4/YeuxVariantesRD.tsx.
//   ../../node_modules/.bin/remotion render src/index-a52-yeux.tsx YeuxRoiDemon out/t4/roi-demon/yeux --sequence --image-format=jpeg --concurrency=2 --frames=0-35
// puis /usr/bin/python3 outils/planche_yeux_a52.py
import React from "react";
import {Composition, registerRoot} from "remotion";
import {YeuxRoiDemon, N_YEUX_RD} from "./t4/YeuxVariantesRD";
const RootYeux: React.FC = () => (<Composition id="YeuxRoiDemon" component={YeuxRoiDemon} width={640} height={640} fps={30} durationInFrames={N_YEUX_RD} />);
registerRoot(RootYeux);
