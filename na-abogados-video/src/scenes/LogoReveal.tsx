import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {GoldDust} from '../fx/GoldDust';
import {VolumetricRays} from '../fx/VolumetricRays';
import {clamp} from '../lib/palette';
import {PEAK} from '../lib/timing';
import {LogoBackdrop, LogoImage} from './Logo';

/** 5 · REVELACIÓN — on the peak: flash, shockwave, the logo lands. */
export const LogoReveal: React.FC<{start: number}> = ({start}) => {
	const abs = useCurrentFrame() + start;
	const {fps} = useVideoConfig();
	const s = spring({frame: abs - PEAK, fps, config: {damping: 16, stiffness: 170, mass: 0.9}});
	const scale = interpolate(s, [0, 1], [1.12, 1]);
	const radius = interpolate(abs, [PEAK, PEAK + 12], [8, 140], clamp);
	const mask = `radial-gradient(circle at 50% 42%, black ${radius}%, transparent ${radius + 12}%)`;
	const rays = interpolate(abs, [PEAK, PEAK + 4, PEAK + 22], [1.3, 0.9, 0.25], clamp);
	return (
		<AbsoluteFill>
			<LogoBackdrop glow={1 + rays} />
			<VolumetricRays cx={540} cy={760} count={28} power={rays * 0.35} start={start} seed="logo" length={1500} />
			<GoldDust seed="logo-burst" start={start} count={70} layer="far" fall={0.4} intensity={0.9} />
			<LogoImage scale={scale} opacity={interpolate(abs, [PEAK, PEAK + 2], [0, 1], clamp)} mask={mask} />
		</AbsoluteFill>
	);
};
