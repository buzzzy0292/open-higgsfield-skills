import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise3D} from '@remotion/noise';

type Props = {
	seed: string;
	count?: number;
	/** absolute frame offset so motion is continuous across scenes */
	start?: number;
	/** 0..1 global brightness */
	intensity?: number;
	/** positive = particles fall (px/frame) */
	fall?: number;
	/** 'far' small & sharp, 'near' big & blurred bokeh */
	layer?: 'far' | 'mid' | 'near';
};

const LAYER = {
	far: {size: [1.2, 3], blur: 0, alpha: 0.75, drift: 18},
	mid: {size: [2.5, 5], blur: 0.6, alpha: 0.65, drift: 30},
	near: {size: [10, 26], blur: 7, alpha: 0.28, drift: 60},
};

export const GoldDust: React.FC<Props> = ({seed, count = 80, start = 0, intensity = 1, fall = 0, layer = 'mid'}) => {
	const local = useCurrentFrame();
	const frame = local + start;
	const {width, height} = useVideoConfig();
	const L = LAYER[layer];
	const parts = new Array(count).fill(0).map((_, i) => {
		const r = (k: string) => random(`${seed}-${i}-${k}`);
		const size = L.size[0] + r('s') * (L.size[1] - L.size[0]);
		const bx = r('x') * width;
		const by = r('y') * height;
		const t = frame * 0.006;
		const dx = noise3D(seed + 'x', i * 0.37, t, 0) * L.drift;
		const dy = noise3D(seed + 'y', i * 0.37, t, 0) * L.drift;
		let y = by + dy + frame * fall * (0.5 + r('f'));
		y = ((y % (height + 60)) + height + 60) % (height + 60) - 30;
		const twinkle = 0.55 + 0.45 * Math.sin(frame * (0.05 + r('tw') * 0.12) + r('ph') * 6.28);
		const hue = r('c');
		const color = hue < 0.6 ? '245,214,140' : hue < 0.9 ? '212,175,55' : '255,244,214';
		return {x: bx + dx, y, size, a: L.alpha * twinkle * intensity, color};
	});
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
			{parts.map((p, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: p.x,
						top: p.y,
						width: p.size,
						height: p.size,
						borderRadius: '50%',
						background: `radial-gradient(circle, rgba(${p.color},${p.a}) 0%, rgba(${p.color},${p.a * 0.5}) 40%, rgba(${p.color},0) 72%)`,
						filter: L.blur ? `blur(${L.blur}px)` : undefined,
						boxShadow: layer === 'far' ? `0 0 ${p.size * 3}px rgba(${p.color},${p.a * 0.6})` : undefined,
					}}
				/>
			))}
		</AbsoluteFill>
	);
};
