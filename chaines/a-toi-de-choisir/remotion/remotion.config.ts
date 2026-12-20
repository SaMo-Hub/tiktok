import path from "node:path";
import {Config} from "@remotion/cli/config";

// Le chrome-headless-shell de Remotion plante sur ce Mac : on utilise Google Chrome.
Config.setBrowserExecutable(process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
// Fontes, bruitages, musique et épisodes (voix) servis depuis ../assets et ../episodes via public/.
Config.setPublicDir(path.join(process.cwd(), "public"));
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);

// Un seul onglet Chrome : à 4, environ 2 % des images sortaient « en mosaïque » (capture à la mauvaise échelle),
// surtout quand le Mac est chargé ; à 1, aucune, et le rendu est même plus rapide (mesuré le 02/11/2026).
Config.setConcurrency(1);
