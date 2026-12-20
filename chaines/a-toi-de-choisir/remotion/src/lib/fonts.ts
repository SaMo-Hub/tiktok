// Chargement de la police Outfit (OFL) depuis public/fonts, avant le premier rendu.
import {continueRender, delayRender, staticFile} from "remotion";

let charge = false;

export const chargerPolices = () => {
  if (charge || typeof document === "undefined") return;
  charge = true;
  const handle = delayRender("Police Outfit");
  const face = new FontFace("Outfit", `url(${staticFile("fonts/Outfit-VariableFont_wght.ttf")}) format("truetype")`, {
    weight: "100 900",
  });
  face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch((e) => {
      console.error("Police Outfit introuvable", e);
      continueRender(handle);
    });
};
