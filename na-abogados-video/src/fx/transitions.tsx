import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {clamp} from '../lib/palette';

/** Light iris: the outgoing shot burns bright, the next one opens through a golden ring of light. */
const LightIris: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
	children,
	presentationDirection,
	presentationProgress: p,
}) => {
	if (presentationDirection === 'exiting') {
		return <AbsoluteFill style={{filter: `brightness(${1 + p * 1.6})`}}>{children}</AbsoluteFill>;
	}
	const r = interpolate(p, [0, 1], [0, 95], clamp);
	const ringA = interpolate(p, [0, 0.2, 1], [0, 1, 0], clamp);
	return (
		<AbsoluteFill>
			<AbsoluteFill
				style={{
					maskImage: `radial-gradient(circle at 50% 42%, black ${r}%, transparent ${r + 6}%)`,
					WebkitMaskImage: `radial-gradient(circle at 50% 42%, black ${r}%, transparent ${r + 6}%)`,
				}}
			>
				{children}
			</AbsoluteFill>
			<AbsoluteFill
				style={{
					mixBlendMode: 'screen',
					background: `radial-gradient(circle at 50% 42%, rgba(0,0,0,0) ${Math.max(0, r - 3)}%, rgba(255,236,190,${ringA}) ${r + 1}%, rgba(212,175,55,${ringA * 0.5}) ${r + 4}%, rgba(0,0,0,0) ${r + 9}%)`,
				}}
			/>
		</AbsoluteFill>
	);
};

export const lightIris = (): TransitionPresentation<Record<string, never>> => ({component: LightIris, props: {}});

/** Dip through black — used inside the musical gaps. */
const DipToBlack: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
	children,
	presentationDirection,
	presentationProgress: p,
}) => {
	const o =
		presentationDirection === 'exiting'
			? interpolate(p, [0, 0.55], [1, 0], clamp)
			: interpolate(p, [0.55, 1], [0, 1], clamp);
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const dipToBlack = (): TransitionPresentation<Record<string, never>> => ({component: DipToBlack, props: {}});
