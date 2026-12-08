import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {HITS, PEAK} from '../lib/timing';
import {clamp} from '../lib/palette';

/**
 * Global light reactions, all locked to beatmap hits:
 *  - strong hits (>=0.75) get a faint warm lift (1-2 frames)
 *  - the peak gets a 3-frame white-gold flash plus a ring shockwave
 */
export const HitFlash: React.FC = () => {
	const frame = useCurrentFrame();
	let lift = 0;
	for (const h of HITS) {
		if (h.strength < 0.75 || h.frame === PEAK) continue;
		const d = frame - h.frame;
		if (d >= 0 && d < 4) lift = Math.max(lift, (1 - d / 4) * 0.13 * h.strength);
	}
	const flash = interpolate(frame, [PEAK - 1, PEAK, PEAK + 2, PEAK + 5], [0, 1, 0.85, 0], clamp);
	const ring = interpolate(frame, [PEAK, PEAK + 18], [0, 1], clamp);
	const ringA = interpolate(frame, [PEAK, PEAK + 3, PEAK + 18], [0, 0.9, 0], clamp);
	return (
		<>
			{lift > 0 ? (
				<AbsoluteFill style={{mixBlendMode: 'screen', background: `radial-gradient(circle at 50% 45%, rgba(255,226,160,${lift}) 0%, rgba(212,175,55,${lift * 0.4}) 50%, rgba(0,0,0,0) 85%)`}} />
			) : null}
			{ringA > 0 ? (
				<AbsoluteFill style={{mixBlendMode: 'screen', justifyContent: 'center', alignItems: 'center'}}>
					<div
						style={{
							width: 200 + ring * 2400,
							height: 200 + ring * 2400,
							borderRadius: '50%',
							marginTop: -220,
							border: `${30 * (1 - ring) + 4}px solid rgba(245,230,184,${ringA})`,
							boxShadow: `0 0 120px rgba(212,175,55,${ringA}), inset 0 0 120px rgba(212,175,55,${ringA * 0.6})`,
							filter: 'blur(3px)',
						}}
					/>
				</AbsoluteFill>
			) : null}
			{flash > 0 ? (
				<AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, rgba(255,255,250,${flash}) 0%, rgba(255,240,200,${flash * 0.95}) 45%, rgba(212,175,55,${flash * 0.8}) 100%)`}} />
			) : null}
		</>
	);
};
