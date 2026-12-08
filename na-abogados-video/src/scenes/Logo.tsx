import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C} from '../lib/palette';

/**
 * The supplied logo file, untouched: uniform scale + opacity only.
 * The JPEG has a flat #111111 background; the scene background is the same
 * #111111 and the image is composited with `lighten`, so the rectangle edge is
 * invisible while every logo pixel stays exactly as delivered.
 */
export const LOGO_SRC = staticFile('brand/logo_vertical_oscuro.jpg');
export const LOGO_ASPECT = 2312 / 2576;
export const LOGO_W = 1300;
export const LOGO_BOX: React.CSSProperties = {
	left: (1080 - LOGO_W) / 2,
	top: 245,
	width: LOGO_W,
	height: LOGO_W * LOGO_ASPECT,
};

export const LogoImage: React.FC<{scale: number; opacity: number; mask?: string}> = ({scale, opacity, mask}) => (
	<div
		style={{
			position: 'absolute',
			...LOGO_BOX,
			scale: String(scale),
			opacity,
			mixBlendMode: 'lighten',
			maskImage: mask,
			WebkitMaskImage: mask,
		}}
	>
		<Img src={LOGO_SRC} style={{width: '100%', height: '100%', objectFit: 'contain', display: 'block'}} />
	</div>
);

export const LogoBackdrop: React.FC<{glow: number}> = ({glow}) => (
	<AbsoluteFill style={{backgroundColor: C.logoBg}}>
		{/* faint warm aura behind the mark (kept darker than the logo's gold) */}
		<AbsoluteFill
			style={{
				background: `radial-gradient(ellipse 45% 26% at 50% 40%, rgba(212,175,55,${0.1 * glow}) 0%, rgba(138,106,47,${0.05 * glow}) 45%, rgba(17,17,17,0) 75%)`,
			}}
		/>
	</AbsoluteFill>
);
