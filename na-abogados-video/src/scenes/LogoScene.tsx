import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Shine} from '../fx/Shine';
import {clamp} from '../lib/palette';
import {PEAK} from '../lib/timing';
import {LOGO_BOX, LOGO_SRC, LogoImage} from './Logo';
import {C} from '../lib/palette';

/**
 * 5–6 · REVELACIÓN + CIERRE — on the peak, a single band of light crosses the
 * frame and leaves the logo behind it. Then nothing moves. No bounce, no particles.
 */
export const LogoScene: React.FC<{start: number}> = ({start}) => {
	const abs = useCurrentFrame() + start;
	const {durationInFrames} = useVideoConfig();
	const end = start + durationInFrames;
	const SWEEP = 26;
	const p = interpolate(abs, [PEAK + 1, PEAK + 1 + SWEEP], [0, 1], {...clamp, easing: Easing.bezier(0.42, 0, 0.18, 1)});
	// reveal edge follows the light band (in % of the logo box width)
	const edge = -20 + p * 150;
	const mask = `linear-gradient(100deg, black ${edge - 10}%, rgba(0,0,0,0.35) ${edge - 2}%, transparent ${edge + 4}%)`;
	const out = interpolate(abs, [end - 14, end - 1], [1, 0], {...clamp, easing: Easing.in(Easing.quad)});
	return (
		<AbsoluteFill style={{backgroundColor: '#000', opacity: out}}>
			<AbsoluteFill style={{backgroundColor: C.logoBg}} />
			<LogoImage scale={1} opacity={1} mask={p >= 1 ? undefined : mask} />
			<Shine src={LOGO_SRC} progress={p} style={LOGO_BOX} strength={0.9} />
		</AbsoluteFill>
	);
};
