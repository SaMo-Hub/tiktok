import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Le chrome-headless-shell téléchargé par Remotion (Chromium 157) plante sur ce Mac
// (« icudtl.dat not found in bundle ») : on utilise le Google Chrome installé.
Config.setBrowserExecutable("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
Config.setChromeMode("chrome-for-testing");
