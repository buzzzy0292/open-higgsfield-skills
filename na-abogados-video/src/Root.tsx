import React from 'react';
import {Composition} from 'remotion';
import {NAPromo} from './NAPromo';
import {DURATION} from './lib/timing';

export const RemotionRoot: React.FC = () => {
	return (
		<Composition
			id="NAPromo"
			component={NAPromo}
			durationInFrames={DURATION}
			fps={30}
			width={1080}
			height={1920}
			defaultProps={{debug: false, hdri: '', owlModel: '', scalesModel: '', themisModel: ''}}
		/>
	);
};
