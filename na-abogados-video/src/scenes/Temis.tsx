import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraLayer, CameraRig} from '../fx/CameraRig';
import {GoldDust} from '../fx/GoldDust';
import {Smoke} from '../fx/Smoke';
import {VolumetricRays} from '../fx/VolumetricRays';
import {Vignette} from '../fx/Vignette';
import {Themis} from '../engravings/Themis';
import {clamp} from '../lib/palette';
import {CUTS, MOMENTS, PEAK, energyAt, hitPulse} from '../lib/timing';
import {Column, Marble} from './Architecture';

/** 4 · AUTORIDAD — monumental low-angle Themis; rays explode on the strongest hit. */
export const Temis: React.FC<{start: number; themisSrc?: string}> = ({start, themisSrc}) => {
	const abs = useCurrentFrame() + start;
	const {fps} = useVideoConfig();
	const t0 = CUTS.toThemis;
	const raysAt = MOMENTS.themisRays;
	const swordAt = MOMENTS.themisSword;
	const draw = interpolate(abs, [start, t0 + 14], [0.2, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const reveal = interpolate(abs, [start, t0 + 4], [0, 1], clamp);
	const burst = abs >= raysAt ? spring({frame: abs - raysAt, fps, config: {damping: 18, stiffness: 120}}) : 0;
	const preBuild = interpolate(abs, [PEAK - 18, PEAK], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	const rays = 0.15 + burst * (0.75 + 0.25 * energyAt(abs)) + preBuild * 0.8;
	// camera accelerates toward the peak
	const zoom = interpolate(abs, [start, raysAt, PEAK], [1.0, 1.04, 1.24], {...clamp, easing: Easing.in(Easing.quad)});
	const swordShine = abs >= swordAt ? interpolate(abs, [swordAt, swordAt + 14], [0, 1.1], clamp) : abs >= raysAt ? interpolate(abs, [raysAt, raysAt + 16], [0, 1.1], clamp) : null;
	return (
		<AbsoluteFill style={{backgroundColor: '#050505'}}>
			<CameraRig camera={{zoom, x: 0, y: interpolate(abs, [start, PEAK], [-40, 60], clamp), rotX: interpolate(abs, [start, PEAK], [10, 6], clamp), rotY: 0, pulse: hitPulse(abs, 0.5)}}>
				<CameraLayer depth={0}>
					<AbsoluteFill style={{opacity: 0.35}}>
						<Marble seed={77} brightness={0.6} />
					</AbsoluteFill>
				</CameraLayer>
				<CameraLayer depth={0.2}>
					<VolumetricRays cx={540} cy={470} count={26} power={rays} start={start} seed="themis" length={1900} />
				</CameraLayer>
				<CameraLayer depth={0.45}>
					<AbsoluteFill style={{opacity: 0.55 + 0.45 * burst}}>
						<Column x={80} top={120} width={150} height={1800} rim={0.4 + burst * 0.6} side="left" />
						<Column x={1000} top={120} width={150} height={1800} rim={0.4 + burst * 0.6} side="right" />
					</AbsoluteFill>
				</CameraLayer>
				<CameraLayer depth={0.5}>
					<Smoke seed="themis" start={start} opacity={0.25} y={0.88} />
				</CameraLayer>
				<CameraLayer depth={1}>
					{/* low angle: the statue leans back in perspective */}
					<AbsoluteFill style={{perspective: 1100, perspectiveOrigin: '50% 100%'}}>
						<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 150, rotate: 'x 9deg', transformOrigin: '50% 100%'}}>
							<div style={{opacity: reveal}}>
								<Themis width={830} draw={draw} glow={0.6 + 0.7 * burst} shine={swordShine} scalesTilt={Math.sin((abs - start) * 0.12) * 4 * (1 - burst)} src={themisSrc} />
							</div>
						</AbsoluteFill>
					</AbsoluteFill>
				</CameraLayer>
				<CameraLayer depth={0.8}>
					<GoldDust seed="themis-far" start={start} count={120} layer="far" intensity={0.6 + 0.6 * burst} />
				</CameraLayer>
				<CameraLayer depth={1.5}>
					<GoldDust seed="themis-near" start={start} count={10} layer="near" intensity={0.7 + preBuild} />
				</CameraLayer>
			</CameraRig>
			{/* light gathering just before the peak */}
			<AbsoluteFill style={{mixBlendMode: 'screen', background: `radial-gradient(circle at 50% 33%, rgba(255,240,200,${0.55 * preBuild}) 0%, rgba(212,175,55,${0.3 * preBuild}) 30%, rgba(0,0,0,0) 65%)`}} />
			<Vignette strength={0.8} />
		</AbsoluteFill>
	);
};
