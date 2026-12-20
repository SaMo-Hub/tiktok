import React from "react";
import {Composition} from "remotion";
import {Essai, FPS, DUREE} from "./Essai";
import {Fiche, FICHE_N} from "./Fiche";
import {Comparaison, VUES_COMPARAISON} from "./Comparaison";

export const Root: React.FC = () => (
  <>
    <Composition id="Essai" component={Essai} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(DUREE * FPS)} />
    <Composition id="Fiche" component={Fiche} width={1080} height={1920} fps={FPS} durationInFrames={FICHE_N} />
    <Composition id="Comparaison" component={Comparaison} width={1080} height={1920} fps={FPS} durationInFrames={VUES_COMPARAISON.length} />
  </>
);
