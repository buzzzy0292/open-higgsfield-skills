import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';

/** Slow drifting haze made of large blurred blobs. */
export const Smoke: React.FC<{seed: string; start?: number; opacity?: number; tint?: string; count?: number; y?: number}> = ({
	seed,
	start = 0,
	opacity = 0.25,
	tint = '120,110,95',
	count = 7,
	y = 0.7,
}) => {
	const frame = useCurrentFrame() + start;
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', filter: 'blur(40px)', opacity, pointerEvents: 'none'}}>
			{new Array(count).fill(0).map((_, i) => {
				const r = (k: string) => random(`${seed}${i}${k}`);
				const size = 500 + r('s') * 700;
				const x = r('x') * width + noise2D(seed, i, frame * 0.004) * 220 + frame * (r('v') - 0.5) * 0.8;
				const yy = height * y + (r('y') - 0.5) * height * 0.6 + noise2D(seed + 'y', i, frame * 0.004) * 120;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x - size / 2,
							top: yy - size / 2,
							width: size,
							height: size * 0.6,
							borderRadius: '50%',
							background: `radial-gradient(ellipse, rgba(${tint},0.55) 0%, rgba(${tint},0.18) 45%, rgba(0,0,0,0) 70%)`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};
