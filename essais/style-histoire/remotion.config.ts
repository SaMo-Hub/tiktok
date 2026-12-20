import {Config} from "@remotion/cli/config";

// Le chrome-headless-shell de Remotion plante sur ce Mac : on utilise Google Chrome.
Config.setBrowserExecutable("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
// Concurrence 1 : évite les images « en mosaïque » (voir CLAUDE.md de la racine).
Config.setConcurrency(1);
