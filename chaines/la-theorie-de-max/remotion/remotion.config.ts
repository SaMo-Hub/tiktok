import {Config} from '@remotion/cli/config';

// Le chrome-headless-shell de Remotion plante sur ce Mac (« icudtl.dat not found ») :
// rendu avec le Google Chrome installé.
Config.setBrowserExecutable('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
Config.setChromiumOpenGlRenderer('angle');
