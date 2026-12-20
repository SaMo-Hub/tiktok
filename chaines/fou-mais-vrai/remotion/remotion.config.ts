import {Config} from '@remotion/cli/config';

// Le chrome-headless-shell téléchargé par Remotion plante sur ce Mac (« icudtl.dat not found ») :
// on rend avec le Google Chrome installé, ce qui évite aussi de retélécharger ~570 Mo de navigateur.
Config.setBrowserExecutable('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
