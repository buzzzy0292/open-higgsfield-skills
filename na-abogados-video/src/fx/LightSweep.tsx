import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from '../lib/palette';

/** A warm diagonal band of light that crosses the frame once. */
export const LightSweep: React.FC<{at: number; duration?: number; angle?: number; strength?: number; width?: number}> = ({
	at,
	duration = 26,
	angle = 72,
	strength = 1,
	width = 34,
}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [at, at + duration], [-0.6, 1.6], {...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1)});
	const vis = interpolate(frame, [at - 1, at + 2, at + duration - 6, at + duration], [0, 1, 1, 0], clamp);
	if (vis <= 0) return null;
	const c = p * 100;
	return (
		<AbsoluteFill
			style={{
				mixBlendMode: 'screen',
				opacity: vis * strength,
				background: `linear-gradient(${angle}deg, rgba(0,0,0,0) ${c - width}%, rgba(138,106,47,0.35) ${c - width / 2}%, rgba(255,236,190,0.95) ${c}%, rgba(212,175,55,0.4) ${c + width / 3}%, rgba(0,0,0,0) ${c + width / 1.5}%)`,
			}}
		/>
	);
};
