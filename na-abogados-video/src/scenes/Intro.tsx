import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {CameraLayer, CameraRig} from '../fx/CameraRig';
import {GoldDust} from '../fx/GoldDust';
import {LightSweep} from '../fx/LightSweep';
import {Smoke} from '../fx/Smoke';
import {Vignette} from '../fx/Vignette';
import {clamp} from '../lib/palette';
import {CUTS, MOMENTS, energyAt, hitPulse} from '../lib/timing';
import {Column, Floor, Marble} from './Architecture';

/** 1 · OSCURIDAD — a warm sweep reveals black-marble columns and floating gold dust. */
export const Intro: React.FC<{start: number}> = ({start}) => {
	const abs = useCurrentFrame() + start;
	const sweep = MOMENTS.sweep;
	const end = CUTS.toOwl;
	// the hall "remembers" the light after the sweep passes
	const lit = interpolate(abs, [sweep, sweep + 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const rim = lit * (0.55 + 0.6 * hitPulse(abs, 0.5, 10));
	const zoom = interpolate(abs, [0, end], [1.0, 1.16], {...clamp, easing: Easing.inOut(Easing.sin)});
	const cols = [
		{x: 120, w: 170, top: 280, h: 1500, side: 'left' as const, depth: 0.9},
		{x: 960, w: 170, top: 280, h: 1500, side: 'right' as const, depth: 0.9},
		{x: 330, w: 110, top: 470, h: 1000, side: 'left' as const, depth: 0.5},
		{x: 750, w: 110, top: 470, h: 1000, side: 'right' as const, depth: 0.5},
		{x: 450, w: 64, top: 600, h: 620, side: 'left' as const, depth: 0.2},
		{x: 630, w: 64, top: 600, h: 620, side: 'right' as const, depth: 0.2},
	];
	return (
		<AbsoluteFill style={{backgroundColor: '#050505'}}>
			<CameraRig camera={{zoom, x: 0, y: interpolate(abs, [0, end], [20, -30], clamp), rotX: 0, rotY: interpolate(abs, [0, end], [-3, 2], clamp), pulse: hitPulse(abs, 0.5)}}>
				<CameraLayer depth={0}>
					<AbsoluteFill style={{opacity: lit}}>
						<Marble seed={11} brightness={0.6 + lit * 0.6} />
						{/* back wall glow where the light lands */}
						<AbsoluteFill style={{background: `radial-gradient(ellipse 40% 30% at 50% 42%, rgba(212,175,55,${0.18 * lit}) 0%, rgba(0,0,0,0) 70%)`}} />
					</AbsoluteFill>
					<AbsoluteFill style={{opacity: lit}}>
						<Floor horizon={1220} light={lit} />
					</AbsoluteFill>
				</CameraLayer>
				{[0.2, 0.5, 0.9].map((d) => (
					<CameraLayer key={d} depth={d}>
						<AbsoluteFill style={{opacity: lit, filter: d < 0.3 ? 'blur(1.5px)' : undefined}}>
							{cols
								.filter((c) => c.depth === d)
								.map((c) => (
									<Column key={c.x} x={c.x} top={c.top} width={c.w} height={c.h} rim={rim} side={c.side} />
								))}
						</AbsoluteFill>
					</CameraLayer>
				))}
				<CameraLayer depth={0.6}>
					<Smoke seed="intro" start={start} opacity={0.3 * lit} y={0.75} />
				</CameraLayer>
				<CameraLayer depth={0.7}>
					<GoldDust seed="intro-far" start={start} count={110} layer="far" intensity={0.15 + 0.85 * lit * (0.7 + 0.3 * energyAt(abs))} />
				</CameraLayer>
				<CameraLayer depth={1.3}>
					<GoldDust seed="intro-near" start={start} count={10} layer="near" intensity={lit} />
				</CameraLayer>
			</CameraRig>
			<LightSweep at={sweep - start} duration={24} angle={70} />
			{/* the opening glint on frame 0 (song starts) */}
			<AbsoluteFill
				style={{
					mixBlendMode: 'screen',
					opacity: interpolate(abs, [0, 2, 9], [0, 0.8, 0], clamp),
					background: `radial-gradient(ellipse 6% 0.6% at 50% 42%, rgba(255,240,200,1) 0%, rgba(212,175,55,0.5) 40%, rgba(0,0,0,0) 100%)`,
					scale: String(interpolate(abs, [0, 9], [0.4, 2.5], clamp)),
				}}
			/>
			<Vignette strength={0.9} />
		</AbsoluteFill>
	);
};
