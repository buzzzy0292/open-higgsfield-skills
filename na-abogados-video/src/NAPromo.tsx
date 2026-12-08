import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {FilmGrain} from './fx/FilmGrain';
import {HitFlash} from './fx/HitFlash';
import {SafeZoneOverlay} from './fx/SafeZoneOverlay';
import {dipToBlack, lightIris} from './fx/transitions';
import {C} from './lib/palette';
import {CUTS, DURATION, PEAK, TRANSITION} from './lib/timing';
import {Balanza} from './scenes/Balanza';
import {Buho} from './scenes/Buho';
import {Cierre} from './scenes/Cierre';
import {Intro} from './scenes/Intro';
import {LogoReveal} from './scenes/LogoReveal';
import {Temis} from './scenes/Temis';

export type NAPromoProps = {
	debug: boolean;
	/** optional realistic replacements for the code-built engravings (paths in public/) */
	owlSrc: string;
	scalesSrc: string;
	themisSrc: string;
};

const opt = (p: string) => (p ? staticFile(p) : undefined);

// Every boundary comes from the beatmap (see lib/timing.ts).
// A transition of T frames ends exactly on its cut, so the next scene's
// local frame 0 is (cut - T).
const owlStart = CUTS.toOwl - TRANSITION.iris;
const scalesStart = CUTS.toScales - TRANSITION.dip;
const themisStart = CUTS.toThemis - TRANSITION.dip;

export const NAPromo: React.FC<NAPromoProps> = ({debug, owlSrc, scalesSrc, themisSrc}) => {
	return (
		<AbsoluteFill style={{backgroundColor: C.bg}}>
			<Audio name="Música" src={staticFile('audio/musica.m4a')} />
			<TransitionSeries>
				<TransitionSeries.Sequence name="1 Oscuridad" durationInFrames={CUTS.toOwl}>
					<Intro start={0} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={lightIris()} timing={linearTiming({durationInFrames: TRANSITION.iris})} />
				<TransitionSeries.Sequence name="2 Sabiduría" durationInFrames={CUTS.toScales - owlStart}>
					<Buho start={owlStart} owlSrc={opt(owlSrc)} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={dipToBlack()} timing={linearTiming({durationInFrames: TRANSITION.dip})} />
				<TransitionSeries.Sequence name="3 Justicia" durationInFrames={CUTS.toThemis - scalesStart}>
					<Balanza start={scalesStart} scalesSrc={opt(scalesSrc)} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={dipToBlack()} timing={linearTiming({durationInFrames: TRANSITION.dip})} />
				<TransitionSeries.Sequence name="4 Autoridad" durationInFrames={CUTS.toLogo - themisStart}>
					<Temis start={themisStart} themisSrc={opt(themisSrc)} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="5 Revelación" durationInFrames={CUTS.toClose - CUTS.toLogo}>
					<LogoReveal start={CUTS.toLogo} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="6 Cierre" durationInFrames={DURATION - CUTS.toClose}>
					<Cierre start={CUTS.toClose} />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			{/* grain only on the cinematic part — never over the logo */}
			<Sequence name="Grano" durationInFrames={PEAK} layout="none">
				<FilmGrain opacity={0.08} />
			</Sequence>
			<HitFlash />
			<SafeZoneOverlay debug={debug} />
		</AbsoluteFill>
	);
};
