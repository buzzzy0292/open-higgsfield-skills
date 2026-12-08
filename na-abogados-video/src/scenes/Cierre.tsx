import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {GoldDust} from '../fx/GoldDust';
import {Shine} from '../fx/Shine';
import {clamp} from '../lib/palette';
import {MOMENTS, energyAt} from '../lib/timing';
import {LOGO_BOX, LOGO_SRC, LogoBackdrop, LogoImage} from './Logo';

/** 6 · CIERRE — the logo holds, one shine pass on a beat, dust falls, fade out. */
export const Cierre: React.FC<{start: number}> = ({start}) => {
	const local = useCurrentFrame();
	const abs = local + start;
	const {durationInFrames} = useVideoConfig();
	const end = start + durationInFrames;
	const shineAt = MOMENTS.logoShine;
	const shine = interpolate(abs, [shineAt, shineAt + 26], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
	const out = interpolate(abs, [end - 12, end - 1], [1, 0], clamp);
	return (
		<AbsoluteFill style={{opacity: out, backgroundColor: '#000'}}>
			<LogoBackdrop glow={0.6 + 0.6 * energyAt(abs)} />
			<GoldDust seed="close-fall" start={start} count={70} layer="far" fall={0.7} intensity={0.75} />
			<GoldDust seed="close-mid" start={start} count={16} layer="mid" fall={0.45} intensity={0.5} />
			<LogoImage scale={1} opacity={1} />
			<Shine src={LOGO_SRC} progress={shine} style={LOGO_BOX} />
		</AbsoluteFill>
	);
};
