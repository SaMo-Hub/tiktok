// Entrée de rendu de l'extrait animé « lumière douce » (22/12/2026). Son ajouté ensuite par ffmpeg (episodes/a57-dos/test-anime/son.wav).
//   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-essai-doux-anime.ts EssaiDouxAnime out/t4/essai-doux-anime/x.mp4 --concurrency=1 --timeout=280000 --scale=0.5 --props='{"n":16}'
import React from "react";
import {Composition, registerRoot} from "remotion";
import {EssaiDouxAnime, FIN} from "./t4/EssaiDouxAnime";
const C = (id: string, fps: number) => React.createElement(Composition, {key: id, id, component: EssaiDouxAnime, width: 1080, height: 1920, fps, durationInFrames: Math.round(FIN * fps)});
const R: React.FC = () => React.createElement(React.Fragment, null, C("EssaiDouxAnime", 30), C("EssaiDouxAnime60", 60));
registerRoot(R);
