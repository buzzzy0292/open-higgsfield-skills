import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {PEAK} from '../lib/timing';
import {clamp} from '../lib/palette';

/** The only flash in the film: 3 frames of white-gold light on the musical peak. */
export const HitFlash: React.FC = () => {
	const frame = useCurrentFrame();
	const flash = interpolate(frame, [PEAK - 1, PEAK, PEAK + 2, PEAK + 6], [0, 1, 0.8, 0], clamp);
	if (flash <= 0) return null;
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(circle at 50% 42%, rgba(255,253,246,${flash}) 0%, rgba(255,240,208,${flash * 0.95}) 50%, rgba(214,182,110,${flash * 0.85}) 100%)`,
			}}
		/>
	);
};
