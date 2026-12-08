import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraLayer, CameraRig} from '../fx/CameraRig';
import {GoldDust} from '../fx/GoldDust';
import {Smoke} from '../fx/Smoke';
import {Vignette} from '../fx/Vignette';
import {Owl} from '../engravings/Owl';
import {clamp} from '../lib/palette';
import {CUTS, MOMENTS, energyAt, hitPulse} from '../lib/timing';
import {Marble} from './Architecture';

/** 2 · SABIDURÍA — the owl emerges from shadow; its eyes ignite on the hit. */
export const Buho: React.FC<{start: number; owlSrc?: string}> = ({start, owlSrc}) => {
	const abs = useCurrentFrame() + start;
	const {fps} = useVideoConfig();
	const t0 = CUTS.toOwl;
	const eyesAt = MOMENTS.owlEyes;
	const end = CUTS.toScales;
	const draw = interpolate(abs, [t0 - 8, t0 + 34], [0, 1], {...clamp, easing: Easing.bezier(0.3, 0.1, 0.2, 1)});
	const emerge = interpolate(abs, [t0 - 10, t0 + 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const ignite = spring({frame: abs - eyesAt, fps, config: {damping: 14, stiffness: 160}});
	const eyes = abs < eyesAt ? 0 : ignite * (0.85 + 0.15 * energyAt(abs));
	// slow push toward the eyes, then a tiny lunge on the eye hit
	const zoom =
		interpolate(abs, [start, end], [1.0, 1.22], {...clamp, easing: Easing.inOut(Easing.sin)}) +
		(abs >= eyesAt ? 0.05 * spring({frame: abs - eyesAt, fps, config: {damping: 20}}) : 0);
	const shine = interpolate(abs, [eyesAt + 2, eyesAt + 26], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: '#050505'}}>
			<CameraRig camera={{zoom, x: 0, y: interpolate(abs, [start, end], [30, 90], clamp), rotX: interpolate(abs, [start, end], [4, 0], clamp), rotY: 0, pulse: hitPulse(abs, 0.55)}}>
				<CameraLayer depth={0}>
					<AbsoluteFill style={{opacity: 0.45}}>
						<Marble seed={41} brightness={0.7} />
					</AbsoluteFill>
					{/* back rim light: a warm halo behind the owl */}
					<AbsoluteFill
						style={{
							background: `radial-gradient(ellipse 42% 30% at 50% 40%, rgba(212,175,55,${0.32 * emerge + 0.2 * eyes}) 0%, rgba(138,106,47,${0.12 * emerge}) 40%, rgba(0,0,0,0) 72%)`,
						}}
					/>
				</CameraLayer>
				<CameraLayer depth={0.4}>
					<Smoke seed="owl" start={start} opacity={0.22} y={0.62} />
				</CameraLayer>
				<CameraLayer depth={1}>
					<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 300}}>
						<div
							style={{
								opacity: emerge,
								filter: `brightness(${0.4 + 0.6 * emerge})`,
								translate: `0px ${interpolate(emerge, [0, 1], [40, 0])}px`,
							}}
						>
							<Owl width={820} draw={draw} eyes={eyes} glow={0.6 + 0.6 * eyes} shine={abs >= eyesAt ? shine : null} src={owlSrc} />
						</div>
					</AbsoluteFill>
				</CameraLayer>
				<CameraLayer depth={0.8}>
					<GoldDust seed="owl-far" start={start} count={90} layer="far" intensity={0.6 + 0.4 * energyAt(abs)} />
				</CameraLayer>
				<CameraLayer depth={1.4}>
					<GoldDust seed="owl-near" start={start} count={9} layer="near" intensity={0.8} />
				</CameraLayer>
			</CameraRig>
			{/* shadow that the owl emerges from */}
			<AbsoluteFill style={{background: `radial-gradient(ellipse 60% 50% at 50% 45%, rgba(5,5,5,0) ${30 + emerge * 40}%, rgba(5,5,5,${0.9 - emerge * 0.4}) 100%)`}} />
			<Vignette strength={0.85} />
		</AbsoluteFill>
	);
};
