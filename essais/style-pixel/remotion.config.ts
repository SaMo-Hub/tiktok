import {Config} from "@remotion/cli/config";

// Le chrome-headless-shell de Remotion plante sur ce Mac : on utilise Google Chrome.
Config.setBrowserExecutable("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
// À 2 onglets, des images de la vue coupée (plans de découpe) sortaient corrompues, en bandes répétées.
Config.setConcurrency(1);
