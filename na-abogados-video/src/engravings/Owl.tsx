import React from 'react';
import {Engraving, EngravingProps, F, P} from './Engraving';

/** Heraldic owl, front-facing, engraved in gold. viewBox 800x1000. */
const BODY =
	'M250,262 C238,215 228,180 222,140 C262,170 300,205 330,232 C375,218 425,218 470,232 C500,205 538,170 578,140 C572,180 562,215 550,262 C628,370 652,560 572,790 C520,840 470,858 400,866 C330,858 280,840 228,790 C148,560 172,370 250,262 Z';
const DISC =
	'M400,302 C340,246 214,268 214,378 C214,468 320,494 400,452 C480,494 586,468 586,378 C586,268 460,246 400,302 Z';

const halfWidthAt = (y: number) => (y < 640 ? 175 + (y - 500) * 0.25 : 210 - (y - 640) * 0.62);

const feathers = (() => {
	const out: string[] = [];
	let row = 0;
	for (let y = 515; y <= 780; y += 34, row++) {
		const hw = halfWidthAt(y) * 0.72;
		const step = 38;
		const off = row % 2 ? step / 2 : 0;
		for (let x = 400 - hw + off; x <= 400 + hw; x += step) {
			out.push(`M${x - 16},${y} Q${x},${y + 24} ${x + 16},${y}`);
		}
	}
	return out;
})();

const wing = (side: 1 | -1) => {
	const m = (x: number) => 400 + side * (x - 400);
	const lines = [
		`M${m(262)},430 C${m(190)},520 ${m(186)},680 ${m(262)},812`,
		`M${m(305)},468 C${m(262)},560 ${m(262)},700 ${m(300)},806`,
	];
	for (let i = 0; i < 7; i++) {
		const y = 520 + i * 40;
		lines.push(`M${m(296 - i * 0.6)},${y} L${m(232 - Math.abs(3 - i) * 4)},${y + 34}`);
	}
	return lines;
};

export const Owl: React.FC<EngravingProps & {eyes?: number; width?: number}> = ({eyes = 0, width = 820, ...rest}) => {
	const height = (width / 800) * 1000;
	const eyeGlow = Math.max(0, eyes);
	return (
		<div style={{position: 'relative', width, height}}>
			<Engraving viewBox="0 0 800 1000" width={width} height={height} {...rest}>
				<F d={BODY} />
				{/* branch + talons */}
				<P d="M90,872 C280,848 520,890 712,858" w={3} delay={0.1} />
				<P d="M120,880 C110,905 92,915 70,918" w={2} delay={0.2} />
				<P d="M650,866 C672,890 700,898 728,896" w={2} delay={0.2} />
				<P d="M345,852 c-6,16 -2,30 8,36 M370,856 c-2,16 2,30 10,34 M430,856 c2,16 -2,30 -10,34 M455,852 c6,16 2,30 -8,36" w={3} />
				<P d="M362,866 L400,946 L438,866" w={2.5} />
				<P d="M380,880 L400,925 L420,880" w={1.5} delay={0.3} />
				<P d={BODY} w={3.2} />
				<P d={DISC} w={2.4} delay={0.05} />
				{/* inner disc rings */}
				<P d="M400,318 C350,272 240,292 240,378 C240,450 330,470 400,436" w={1.2} delay={0.2} />
				<P d="M400,318 C450,272 560,292 560,378 C560,450 470,470 400,436" w={1.2} delay={0.2} />
				{/* eyes */}
				{[325, 475].map((cx) => (
					<g key={cx}>
						<P d={`M${cx - 60},372 a60,60 0 1,0 120,0 a60,60 0 1,0 -120,0`} w={2.6} />
						<P d={`M${cx - 44},372 a44,44 0 1,0 88,0 a44,44 0 1,0 -88,0`} w={1.4} delay={0.15} />
						<P d={`M${cx - 26},372 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0`} w={2} fill={eyes > 0.25} delay={0.3} />
					</g>
				))}
				{/* brow + beak */}
				<P d="M290,300 Q350,292 400,352 Q450,292 510,300" w={2.4} />
				<P d="M400,352 L378,420 L400,468 L422,420 Z" w={2.2} fill />
				<P d="M400,360 L400,456" w={1} delay={0.4} />
				{/* ear tuft detail */}
				<P d="M240,160 C262,190 290,214 318,236 M560,160 C538,190 510,214 482,236" w={1.2} delay={0.3} />
				{wing(-1).map((d, i) => <P key={`wl${i}`} d={d} w={i < 2 ? 2.2 : 1.3} delay={0.25} />)}
				{wing(1).map((d, i) => <P key={`wr${i}`} d={d} w={i < 2 ? 2.2 : 1.3} delay={0.25} />)}
				{feathers.map((d, i) => <P key={`f${i}`} d={d} w={1.4} delay={0.35 + (i / feathers.length) * 0.4} />)}
			</Engraving>
			{/* eye ignition: light living inside the pupils */}
			{eyeGlow > 0
				? [325, 475].map((cx) => (
						<div
							key={cx}
							style={{
								position: 'absolute',
								left: (cx / 800) * width - 90,
								top: (372 / 1000) * height - 90,
								width: 180,
								height: 180,
								borderRadius: '50%',
								mixBlendMode: 'screen',
								background: `radial-gradient(circle, rgba(255,250,225,${eyeGlow}) 0%, rgba(245,214,140,${eyeGlow * 0.85}) 14%, rgba(212,175,55,${eyeGlow * 0.4}) 32%, rgba(0,0,0,0) 62%)`,
							}}
						/>
					))
				: null}
		</div>
	);
};
