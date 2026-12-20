import { continueRender, delayRender, staticFile } from 'remotion';

// Nunito (OFL, public/fonts) : police des sous-titres (STYLE.md §4)
export const FONT = 'Nunito';

const handle = delayRender('Chargement de Nunito');
const face = new FontFace(FONT, `url(${staticFile('fonts/Nunito-wght.ttf')}) format('truetype')`, { weight: '200 1000' });
face
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(handle);
  })
  .catch((err) => {
    console.error(err);
    continueRender(handle);
  });
