import React from 'react';
import {Img} from 'remotion';

/**
 * Luxury gold-engraving renderer.
 * Children are drawn with <P/> (stroked path) and <F/> (dark fill that occludes).
 * The art is rendered in 3 passes: soft gold glow, crisp gold gradient lines,
 * and a moving "shine" band (screen blended) that sweeps across the lines.
 *
 * If `src` is given (a realistic PNG/WebP with alpha), it is shown instead,
 * so code-built art can be replaced later without touching the scenes.
 */

type Ctx = {draw: number; pass: 'glow' | 'line' | 'shine' | 'fill'};
const EngravingCtx = React.createContext<Ctx>({draw: 1, pass: 'line'});

export const P: React.FC<{d: string; w?: number; fill?: boolean; delay?: number}> = ({d, w = 2, fill, delay = 0}) => {
	const {draw, pass} = React.useContext(EngravingCtx);
	if (pass === 'fill') return null;
	const p = Math.max(0, Math.min(1, (draw - delay) / Math.max(0.001, 1 - delay)));
	if (p <= 0) return null;
	const width = pass === 'glow' ? w * 4 + 6 : pass === 'shine' ? w * 1.6 : w;
	return (
		<path
			d={d}
			pathLength={1}
			strokeDasharray={p >= 1 ? undefined : '1 1'}
			strokeDashoffset={p >= 1 ? undefined : 1 - p}
			strokeWidth={width}
			style={{fill: fill && pass === 'line' && p >= 1 ? 'var(--gold)' : 'none'}}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	);
};

/** Dark occluding fill (rendered only in the fill pass). */
export const F: React.FC<{d: string; color?: string}> = ({d, color = '#070605'}) => {
	const {pass} = React.useContext(EngravingCtx);
	if (pass !== 'fill') return null;
	return <path d={d} fill={color} stroke="none" />;
};

/** Gold-outlined tube (arms, chains): thick gold then thinner dark core. */
export const Tube: React.FC<{d: string; w: number}> = ({d, w}) => {
	const {pass, draw} = React.useContext(EngravingCtx);
	if (pass === 'fill') return <path d={d} stroke="#070605" strokeWidth={w} fill="none" strokeLinecap="round" />;
	if (pass === 'shine') return <path d={d} strokeWidth={w + 4} fill="none" strokeLinecap="round" opacity={0.5} />;
	if (draw < 1 && pass === 'line') return <P d={d} w={2} />;
	return (
		<g>
			<path d={d} strokeWidth={pass === 'glow' ? w + 14 : w + 4} fill="none" strokeLinecap="round" />
			{pass === 'line' ? <path d={d} stroke="#070605" strokeWidth={w - 2} fill="none" strokeLinecap="round" /> : null}
		</g>
	);
};

export type EngravingProps = {
	/** draw-on progress 0..1 */
	draw?: number;
	/** shine band position 0..1 (null = no shine) */
	shine?: number | null;
	/** glow intensity 0..1+ */
	glow?: number;
	/** optional replacement image */
	src?: string;
	style?: React.CSSProperties;
};

export const Engraving: React.FC<
	EngravingProps & {viewBox: string; width: number; height: number; children: React.ReactNode; shineAngle?: number}
> = ({draw = 1, shine = null, glow = 0.6, src, style, viewBox, width, height, children, shineAngle = 20}) => {
	if (src) {
		return <Img src={src} style={{width, height, objectFit: 'contain', ...style}} />;
	}
	const s = shine ?? -1;
	const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
	const [, , vw, vh] = viewBox.split(' ').map(Number);
	return (
		<div style={{position: 'relative', width, height, ...style}}>
			<svg viewBox={viewBox} width={width} height={height} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<defs>
					<linearGradient id={`gold-${id}`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={vw} y2={vh}>
						<stop offset="0" stopColor="#8a6a2f" />
						<stop offset="0.45" stopColor="#d4af37" />
						<stop offset="0.7" stopColor="#f5e6b8" />
						<stop offset="1" stopColor="#a88438" />
					</linearGradient>
					<linearGradient id={`shine-${id}`} gradientUnits="userSpaceOnUse" x1={-0.2 * vw} y1={0} x2={1.2 * vw} y2={0} gradientTransform={`rotate(${shineAngle} ${vw / 2} ${vh / 2})`}>
						<stop offset={Math.max(0, s - 0.12)} stopColor="#fff" stopOpacity="0" />
						<stop offset={Math.max(0, Math.min(1, s))} stopColor="#fffaf0" stopOpacity="1" />
						<stop offset={Math.min(1, s + 0.12)} stopColor="#fff" stopOpacity="0" />
					</linearGradient>
					<filter id={`glow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
						<feGaussianBlur stdDeviation="9" />
					</filter>
				</defs>
				{/* occluding body */}
				<EngravingCtx.Provider value={{draw, pass: 'fill'}}>
					<g opacity={Math.min(1, draw * 1.5)}>{children}</g>
				</EngravingCtx.Provider>
				{/* soft glow */}
				<EngravingCtx.Provider value={{draw, pass: 'glow'}}>
					<g stroke="#d4af37" fill="none" opacity={0.55 * glow} filter={`url(#glow-${id})`}>
						{children}
					</g>
				</EngravingCtx.Provider>
				{/* crisp lines */}
				<EngravingCtx.Provider value={{draw, pass: 'line'}}>
					<g stroke={`url(#gold-${id})`} fill="none" style={{["--gold" as string]: `url(#gold-${id})`}}>
						{children}
					</g>
				</EngravingCtx.Provider>
				{/* shine sweep */}
				{shine !== null ? (
					<EngravingCtx.Provider value={{draw, pass: 'shine'}}>
						<g stroke={`url(#shine-${id})`} fill="none" style={{mixBlendMode: 'screen'}}>
							{children}
						</g>
					</EngravingCtx.Provider>
				) : null}
			</svg>
		</div>
	);
};
