import React from 'react';
import {AbsoluteFill} from 'remotion';

/** Black marble with faint grey/gold veins (deterministic SVG turbulence). */
export const Marble: React.FC<{seed?: number; brightness?: number; style?: React.CSSProperties; freq?: string}> = ({
	seed = 7,
	brightness = 1,
	style,
	freq = '0.0025 0.009',
}) => {
	const id = `marble-${seed}`;
	return (
		<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, ...style}} preserveAspectRatio="none">
			<filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
				{/* ridged turbulence -> thin veins where the noise crosses zero */}
				<feTurbulence type="turbulence" baseFrequency={freq} numOctaves={4} seed={seed} result="n" />
				<feColorMatrix
					in="n"
					type="matrix"
					values={`0 0 0 0 ${0.62 * brightness}  0 0 0 0 ${0.6 * brightness}  0 0 0 0 ${0.56 * brightness}  -7 0 0 0 1`}
					result="veins"
				/>
				<feComponentTransfer in="veins">
					<feFuncA type="gamma" amplitude={0.32} exponent={2.2} offset={0} />
				</feComponentTransfer>
			</filter>
			{/* soft cloudy depth in the stone */}
			<filter id={`${id}-cloud`} x="0" y="0" width="100%" height="100%">
				<feTurbulence type="fractalNoise" baseFrequency="0.0015 0.004" numOctaves={3} seed={seed + 3} />
				<feColorMatrix type="matrix" values={`0 0 0 0 0.09  0 0 0 0 0.085  0 0 0 0 0.08  0.35 0 0 0 -0.08`} />
			</filter>
			<rect width="100%" height="100%" fill="#050505" />
			<rect width="100%" height="100%" filter={`url(#${id}-cloud)`} />
			<rect width="100%" height="100%" filter={`url(#${id})`} />
		</svg>
	);
};

/** Fluted classical column in black marble with a gold rim light. */
export const Column: React.FC<{x: number; top: number; width: number; height: number; rim: number; side: 'left' | 'right'}> = ({
	x,
	top,
	width,
	height,
	rim,
	side,
}) => {
	const capH = width * 0.32;
	const baseH = width * 0.28;
	const rimGrad = side === 'left' ? '90deg' : '270deg';
	const rimLine = (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				mixBlendMode: 'screen',
				background: `linear-gradient(${rimGrad}, rgba(0,0,0,0) 62%, rgba(138,106,47,${0.35 * rim}) 82%, rgba(245,220,160,${0.9 * rim}) 96%, rgba(255,240,200,${rim}) 100%)`,
			}}
		/>
	);
	return (
		<div style={{position: 'absolute', left: x - width / 2, top, width, height}}>
			{/* capital */}
			<div style={{position: 'absolute', left: -width * 0.18, right: -width * 0.18, top: 0, height: capH * 0.45, background: 'linear-gradient(180deg,#1c1b19,#0a0a09)'}}>
				{rimLine}
			</div>
			<div
				style={{
					position: 'absolute',
					left: -width * 0.1,
					right: -width * 0.1,
					top: capH * 0.45,
					height: capH * 0.55,
					background: 'linear-gradient(180deg,#151412,#070707)',
					clipPath: 'polygon(0 0,100% 0,90% 100%,10% 100%)',
				}}
			>
				{rimLine}
			</div>
			{/* shaft */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: capH,
					bottom: baseH,
					background: `repeating-linear-gradient(90deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) ${width / 22}px, rgba(255,255,255,0.035) ${width / 16}px, rgba(0,0,0,0.55) ${width / 10}px), linear-gradient(90deg,#040404 0%,#191816 28%,#24221f 46%,#121110 70%,#030303 100%)`,
				}}
			>
				{rimLine}
			</div>
			{/* base */}
			<div style={{position: 'absolute', left: -width * 0.14, right: -width * 0.14, bottom: 0, height: baseH, background: 'linear-gradient(180deg,#1a1917,#060606)'}}>
				{rimLine}
			</div>
		</div>
	);
};

/** Reflective marble floor in perspective. */
export const Floor: React.FC<{horizon: number; light: number}> = ({horizon, light}) => (
	<AbsoluteFill style={{perspective: 900, perspectiveOrigin: `50% ${horizon}px`}}>
		<div
			style={{
				position: 'absolute',
				left: -1200,
				right: -1200,
				top: horizon,
				height: 2600,
				transformOrigin: '50% 0%',
				rotate: 'x 78deg',
				overflow: 'hidden',
			}}
		>
			<Marble seed={23} brightness={1.4} freq="0.003 0.002" />
			<div
				style={{
					position: 'absolute',
					inset: 0,
					background: `radial-gradient(ellipse 30% 40% at 50% 10%, rgba(212,175,55,${0.22 * light}) 0%, rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 30%)`,
				}}
			/>
		</div>
	</AbsoluteFill>
);
