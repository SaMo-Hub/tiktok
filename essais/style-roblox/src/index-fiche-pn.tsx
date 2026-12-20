import React from "react";
import {Composition, registerRoot} from "remotion";
import {FichePNV3, N_FICHE_PN} from "./t4/FichePNV3";
registerRoot(() => <Composition id="FichePNV3" component={FichePNV3} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_PN} />);
