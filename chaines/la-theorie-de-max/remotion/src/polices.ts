import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Rethink Sans (OFL, usage commercial autorisé), copiée depuis le vault.
export const POLICE = 'Rethink Sans';
for (const [fichier, poids] of [
	['RethinkSans-SemiBold.ttf', '600'],
	['RethinkSans-Bold.ttf', '700'],
	['RethinkSans-ExtraBold.ttf', '800'],
] as const) {
	loadFont({family: POLICE, url: staticFile(`fonts/${fichier}`), weight: poids});
}
