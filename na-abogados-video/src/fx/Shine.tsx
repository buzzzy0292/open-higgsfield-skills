import React from 'react';
import {AbsoluteFill} from 'remotion';

/**
 * A light band that travels over an image, masked by the image's own
 * luminance: it only lights up the bright (cream / gold) parts of the logo.
 * The logo pixels themselves are never modified — this is a screen-blended
 * layer on top.
 */
export const Shine: React.FC<{src: string; progress: number; style: React.CSSProperties; strength?: number}> = ({
	src,
	progress,
	style,
	strength = 0.85,
}) => {
	if (progress <= 0 || progress >= 1) return null;
	const c = -30 + progress * 160;
	return (
		<div
			style={{
				position: 'absolute',
				...style,
				mixBlendMode: 'screen',
				maskImage: `url(${src})`,
				WebkitMaskImage: `url(${src})`,
				maskMode: 'luminance',
				maskSize: '100% 100%',
				WebkitMaskSize: '100% 100%',
				background: `linear-gradient(105deg, rgba(0,0,0,0) ${c - 14}%, rgba(255,246,222,${strength * 0.5}) ${c - 4}%, rgba(255,252,240,${strength}) ${c}%, rgba(255,246,222,${strength * 0.5}) ${c + 4}%, rgba(0,0,0,0) ${c + 14}%)`,
			}}
		/>
	);
};

export const ShineLayer: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill>{children}</AbsoluteFill>;
