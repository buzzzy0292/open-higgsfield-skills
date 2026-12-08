import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraLayer, CameraRig} from '../fx/CameraRig';
import {GoldDust} from '../fx/GoldDust';
import {VolumetricRays} from '../fx/VolumetricRays';
import {Vignette} from '../fx/Vignette';
import {Scales} from '../engravings/Scales';
import {clamp} from '../lib/palette';
import {CUTS, MOMENTS, energyAt, hitPulse} from '../lib/timing';
import {Floor, Marble} from './Architecture';

/** 3 · JUSTICIA — the golden scales swing and come to rest exactly on the beat. */
export const Balanza: React.FC<{start: number; scalesSrc?: string}> = ({start, scalesSrc}) => {
	const abs = useCurrentFrame() + start;
	const {fps} = useVideoConfig();
	const t0 = CUTS.toScales;
	const bal = MOMENTS.scalesBalance;
	const end = CUTS.toThemis;
	const swing = (f: number) => {
		const k = f - start;
		const amp = interpolate(f, [start, bal], [13, 7], clamp);
		return -amp * Math.cos(k * 0.2);
	};
	const atBal = swing(bal);
	const settle = spring({frame: abs - bal, fps, config: {damping: 9, stiffness: 140, mass: 0.8}});
	const tilt = abs < bal ? swing(abs) : atBal * (1 - settle);
	const draw = interpolate(abs, [start, t0 + 16], [0.15, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const reveal = interpolate(abs, [start, t0 + 6], [0, 1], clamp);
	const shine = abs < bal ? interpolate(abs, [t0, bal], [-0.1, 0.55], clamp) : interpolate(abs, [bal, bal + 14], [0, 1.1], clamp);
	const balFlash = abs >= bal ? interpolate(abs, [bal, bal + 3, bal + 16], [0, 1, 0], clamp) : 0;
	return (
		<AbsoluteFill style={{backgroundColor: '#050505'}}>
			<CameraRig
				camera={{
					zoom: interpolate(abs, [start, end], [1.08, 1.0], {...clamp, easing: Easing.out(Easing.quad)}),
					x: 0,
					y: 0,
					rotX: 2,
					rotY: interpolate(abs, [start, end], [-9, 7], {...clamp, easing: Easing.inOut(Easing.sin)}),
					pulse: hitPulse(abs, 0.5),
				}}
			>
				<CameraLayer depth={0}>
					<AbsoluteFill style={{opacity: 0.4}}>
						<Marble seed={57} brightness={0.7} />
					</AbsoluteFill>
					<Floor horizon={1300} light={0.6 + balFlash} />
				</CameraLayer>
				<CameraLayer depth={0.3}>
					<VolumetricRays cx={540} cy={-80} count={14} spread={36} power={0.45 + 0.25 * energyAt(abs) + balFlash * 0.6} start={start} seed="bal" length={2000} />
				</CameraLayer>
				<CameraLayer depth={1}>
					<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 330}}>
						<div style={{opacity: reveal}}>
							<Scales width={900} tilt={tilt} draw={draw} glow={0.7 + balFlash} shine={shine} src={scalesSrc} />
						</div>
					</AbsoluteFill>
				</CameraLayer>
				<CameraLayer depth={0.8}>
					<GoldDust seed="bal-far" start={start} count={90} layer="far" />
				</CameraLayer>
				<CameraLayer depth={1.4}>
					<GoldDust seed="bal-near" start={start} count={8} layer="near" intensity={0.8} />
				</CameraLayer>
			</CameraRig>
			<Vignette strength={0.85} />
		</AbsoluteFill>
	);
};
