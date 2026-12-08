import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {FilmGrain} from './fx/FilmGrain';
import {HitFlash} from './fx/HitFlash';
import {SafeZoneOverlay} from './fx/SafeZoneOverlay';
import {dipToBlack} from './fx/transitions';
import {CUTS, DURATION, TRANSITION} from './lib/timing';
import {Hall3D} from './scenes3d/Hall3D';
import {Owl3D} from './scenes3d/Owl3D';
import {Scales3D} from './scenes3d/Scales3D';
import {Themis3D} from './scenes3d/Themis3D';
import {LogoScene} from './scenes/LogoScene';

export type NAPromoProps = {
	debug: boolean;
	/** optional files in public/: when empty, code-built fallbacks are used */
	hdri: string;
	owlModel: string;
	scalesModel: string;
	themisModel: string;
};

const opt = (p: string) => (p ? staticFile(p) : undefined);

// Every boundary comes from the beatmap (lib/timing.ts). Each dip-to-black
// ends exactly on its cut, so a scene's local frame 0 is (cut - T).
const T = TRANSITION.dip;
const owlStart = CUTS.toOwl - T;
const scalesStart = CUTS.toScales - T;
const themisStart = CUTS.toThemis - T;

export const NAPromo: React.FC<NAPromoProps> = ({debug, hdri, owlModel, scalesModel, themisModel}) => {
	const env = opt(hdri);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Audio name="Música" src={staticFile('audio/musica.m4a')} />
			<TransitionSeries>
				<TransitionSeries.Sequence name="1 Oscuridad" durationInFrames={CUTS.toOwl}>
					<Hall3D start={0} hdri={env} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={dipToBlack()} timing={linearTiming({durationInFrames: T})} />
				<TransitionSeries.Sequence name="2 Sabiduría" durationInFrames={CUTS.toScales - owlStart}>
					<Owl3D start={owlStart} hdri={env} model={opt(owlModel)} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={dipToBlack()} timing={linearTiming({durationInFrames: T})} />
				<TransitionSeries.Sequence name="3 Justicia" durationInFrames={CUTS.toThemis - scalesStart}>
					<Scales3D start={scalesStart} hdri={env} model={opt(scalesModel)} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={dipToBlack()} timing={linearTiming({durationInFrames: T})} />
				<TransitionSeries.Sequence name="4 Autoridad" durationInFrames={CUTS.toLogo - themisStart}>
					<Themis3D start={themisStart} hdri={env} model={opt(themisModel)} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="5 Logo" durationInFrames={DURATION - CUTS.toLogo}>
					<LogoScene start={CUTS.toLogo} />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			<HitFlash />
			{/* fine, constant film grain over the whole film */}
			<FilmGrain opacity={0.055} />
			<SafeZoneOverlay debug={debug} />
		</AbsoluteFill>
	);
};
