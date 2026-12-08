import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';

/** God-rays fanning out from (cx, cy). `power` 0..1+ drives brightness. */
export const VolumetricRays: React.FC<{
	cx: number;
	cy: number;
	count?: number;
	power: number;
	spread?: number;
	start?: number;
	seed?: string;
	length?: number;
}> = ({cx, cy, count = 22, power, spread = 360, start = 0, seed = 'rays', length = 2200}) => {
	const frame = useCurrentFrame() + start;
	if (power <= 0.001) return null;
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none', filter: 'blur(6px)'}}>
			{new Array(count).fill(0).map((_, i) => {
				const base = -spread / 2 + (spread / count) * i + random(`${seed}${i}`) * (spread / count) * 0.8;
				const wob = noise2D(seed + 'w', i * 0.5, frame * 0.01) * 4;
				const w = 14 + random(`${seed}w${i}`) * 70;
				const a = (0.10 + 0.22 * (0.5 + 0.5 * noise2D(seed + 'a', i, frame * 0.02))) * power;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: cx - w / 2,
							top: cy,
							width: w,
							height: length,
							transformOrigin: '50% 0%',
							rotate: `${180 + base + wob}deg`,
							background: `linear-gradient(to bottom, rgba(255,232,170,${Math.min(1, a * 1.6)}) 0%, rgba(212,175,55,${a}) 25%, rgba(138,106,47,${a * 0.4}) 60%, rgba(0,0,0,0) 100%)`,
							clipPath: 'polygon(45% 0, 55% 0, 100% 100%, 0 100%)',
						}}
					/>
				);
			})}
			<div
				style={{
					position: 'absolute',
					left: cx - 260,
					top: cy - 260,
					width: 520,
					height: 520,
					borderRadius: '50%',
					background: `radial-gradient(circle, rgba(255,240,200,${0.55 * power}) 0%, rgba(212,175,55,${0.25 * power}) 35%, rgba(0,0,0,0) 70%)`,
				}}
			/>
		</AbsoluteFill>
	);
};
