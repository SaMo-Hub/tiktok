import {attendreSonTour} from "../../outils/file-rendus/file";
import {Config} from "@remotion/cli/config";

// Le chrome-headless-shell de Remotion plante sur ce Mac : on utilise Google Chrome. Ailleurs (Windows, Linux), Remotion prend son propre navigateur.
const MAC = process.platform === "darwin";
if (MAC) Config.setBrowserExecutable("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
// À 2 onglets, des images de la vue coupée (plans de découpe) sortaient corrompues, en bandes répétées.
Config.setConcurrency(1);

// File d'attente commune à toutes les sessions : voir outils/file-rendus/README.md. Elle mesure la mémoire avec des outils de macOS : Mac seulement.
if (MAC) attendreSonTour();
