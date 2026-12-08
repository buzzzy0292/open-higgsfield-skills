import React from 'react';
import {Engraving, EngravingProps, F, P} from './Engraving';

/** Scales of justice. viewBox 800x1000. `tilt` in degrees (beam rotation). */
export const Scales: React.FC<EngravingProps & {tilt?: number; width?: number}> = ({tilt = 0, width = 860, ...rest}) => {
	const height = (width / 800) * 1000;
	const px = 400;
	const py = 262;
	const L = 255;
	const rad = (tilt * Math.PI) / 180;
	const ends = [-1, 1].map((s) => ({x: px + s * L * Math.cos(rad), y: py + s * L * Math.sin(rad)}));
	const pan = (x: number, y: number) => {
		const by = y + 290;
		return {
			chains: `M${x},${y + 10} L${x - 96},${by} M${x},${y + 10} L${x},${by} M${x},${y + 10} L${x + 96},${by}`,
			bowl: `M${x - 118},${by} Q${x},${by + 108} ${x + 118},${by} Z`,
			rim: `M${x - 118},${by} Q${x},${by + 16} ${x + 118},${by}`,
			inner: `M${x - 92},${by + 14} Q${x},${by + 80} ${x + 92},${by + 14}`,
		};
	};
	const pans = ends.map((e) => pan(e.x, e.y));
	const beamUp = (s: number) => `M${px},${py - 14} Q${px + s * 130},${py - 26} ${px + s * L},${py - 4}`;
	return (
		<Engraving viewBox="0 0 800 1000" width={width} height={height} {...rest}>
			{/* pedestal */}
			<F d="M250,915 L550,915 L520,880 L470,872 L462,842 L338,842 L330,872 L280,880 Z" />
			<P d="M250,915 L550,915 L520,880 L280,880 Z" w={2.6} />
			<P d="M300,872 L500,872 L478,842 L322,842 Z" w={2.2} />
			<P d="M270,900 L530,900" w={1} delay={0.3} />
			{/* column */}
			<F d="M384,842 L384,300 L416,300 L416,842 Z" />
			<P d="M384,842 L386,300 M416,842 L414,300" w={2.4} />
			<P d="M394,830 L395,312 M400,830 L400,312 M406,830 L405,312" w={0.9} delay={0.35} />
			<P d="M366,842 Q400,820 434,842" w={2} />
			<P d="M372,604 a28,18 0 1,0 56,0 a28,18 0 1,0 -56,0" w={2.2} fill delay={0.2} />
			<P d="M378,320 Q400,296 422,320" w={2} />
			{/* finial */}
			<P d="M400,150 L416,206 L400,236 L384,206 Z" w={2.2} fill />
			<P d="M386,262 a14,14 0 1,0 28,0 a14,14 0 1,0 -28,0" w={2.4} fill />
			{/* beam (rotates around pivot) */}
			<g transform={`rotate(${tilt} ${px} ${py})`}>
				<F d={`M${px - L},${py - 6} Q${px},${py - 34} ${px + L},${py - 6} L${px + L},${py + 6} Q${px},${py - 14} ${px - L},${py + 6} Z`} />
				<P d={beamUp(-1)} w={2.6} />
				<P d={beamUp(1)} w={2.6} />
				<P d={`M${px - L},${py + 6} Q${px},${py - 14} ${px + L},${py + 6}`} w={1.6} />
				<P d={`M${px - L - 12},${py} a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0`} w={2} />
				<P d={`M${px + L - 12},${py} a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0`} w={2} />
				<P d={`M${px - 60},${py - 22} Q${px - 30},${py - 40} ${px},${py - 26} Q${px + 30},${py - 40} ${px + 60},${py - 22}`} w={1.2} delay={0.4} />
			</g>
			{pans.map((p, i) => (
				<g key={i}>
					<P d={p.chains} w={1.3} delay={0.2} />
					<F d={p.bowl} />
					<P d={p.bowl} w={2.6} />
					<P d={p.rim} w={1.4} delay={0.3} />
					<P d={p.inner} w={0.9} delay={0.45} />
				</g>
			))}
		</Engraving>
	);
};
