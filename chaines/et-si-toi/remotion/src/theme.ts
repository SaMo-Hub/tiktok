import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Palette de STYLE.md
export const C = {
  silhouette: "#0B0B10",
  liserePeche: "#F0B478",
  lisereFroid: "#CFDDF2",
  visage: "#EDE6D6",
  sweatBleu: "#306CD8",
  sweatBleuOmbre: "#2457B4",
  turquoise: "#24C0B4",
  bandeau: "#0D0D12",
  jaune: "#F5C530",
  cyan: "#7FE3F0",
  plus: "#2FB357",
  moins: "#D8343A",
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const FONT = "Outfit";

loadFont({ family: FONT, url: staticFile("fonts/Outfit-Black.ttf"), weight: "900" });
loadFont({ family: FONT, url: staticFile("fonts/Outfit-ExtraBold.ttf"), weight: "800" });
