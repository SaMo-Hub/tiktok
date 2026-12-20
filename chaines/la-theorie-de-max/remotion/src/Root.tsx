import React from 'react';
import {Composition, Still} from 'remotion';
import './polices';
import {Planche} from './da/Planche';
import {Fiche} from './da/Fiche';
import {FichePlat, Plat} from './plat/Plat';
import {Ch1A, Ch1B, Ch1C, Ch1D} from './episodes/crush/Ch1Plans';
import {Courte, FILM_FRAMES, Film, dureeCourte} from './episodes/crush/Film';
import {Miniature} from './episodes/crush/Miniature';
import {Courte2, Film2, dureeCourte2} from './episodes/crush/Film2';

const LOOKS = ['toon', 'argile', 'facettes'] as const;

export const Root: React.FC = () => (
	<>
		{LOOKS.map((look) => (
			<React.Fragment key={look}>
				<Still id={`DA-${look}-16x9`} component={Planche} width={1920} height={1080} defaultProps={{look}} />
				<Still id={`DA-${look}-9x16`} component={Planche} width={1080} height={1920} defaultProps={{look}} />
			</React.Fragment>
		))}
		<Still id="Fiche" component={Fiche} width={1920} height={1080} />
		<Still id="Plat-16x9" component={Plat} width={1920} height={1080} />
		<Still id="Plat-9x16" component={Plat} width={1080} height={1920} />
		<Still id="FichePlat" component={FichePlat} width={1920} height={1080} />
		<Still id="Ch1-A" component={Ch1A} width={1920} height={1080} />
		<Still id="Ch1-B" component={Ch1B} width={1920} height={1080} />
		<Still id="Ch1-C" component={Ch1C} width={1920} height={1080} />
		<Still id="Ch1-D" component={Ch1D} width={1920} height={1080} />
		{/* Pilote « crush » : vidéo longue, timeline verticale (aperçu) et les 6 courtes */}
		<Composition id="Crush" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} defaultProps={{vertical: false}} />
		<Composition id="Crush-V" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} defaultProps={{vertical: true}} />
		<Composition id="Crush2" component={Film2} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} defaultProps={{muet: false}} />
		<Still id="Crush-Miniature" component={Miniature} width={1920} height={1080} />
		{[1, 2, 3, 4, 5, 6].map((n) => (
			<Composition key={n} id={`Crush-Courte-${n}`} component={Courte} durationInFrames={dureeCourte(n)} fps={30} width={1080} height={1920} defaultProps={{n}} />
		))}
		{[1, 2, 3, 4, 5, 6].map((n) => (
			<Composition key={`v2-${n}`} id={`Crush2-Courte-${n}`} component={Courte2} durationInFrames={dureeCourte2(n)} fps={30} width={1080} height={1920} defaultProps={{n}} />
		))}
	</>
);
