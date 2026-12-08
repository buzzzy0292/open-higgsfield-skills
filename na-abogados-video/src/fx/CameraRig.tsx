import React from 'react';
import {AbsoluteFill} from 'remotion';

export type CameraState = {
	/** uniform zoom of the whole shot */
	zoom: number;
	/** pan in px */
	x: number;
	y: number;
	/** subtle 3D tilt in degrees */
	rotX: number;
	rotY: number;
	/** beat pulse 0..1, adds up to +3% scale */
	pulse?: number;
};

/**
 * A 3D-ish camera. Children are <CameraLayer depth={..}> elements: depth 0 is
 * the far background (moves least), depth 1 the subject, >1 foreground dust.
 */
export const CameraContext = React.createContext<CameraState>({zoom: 1, x: 0, y: 0, rotX: 0, rotY: 0});

export const CameraRig: React.FC<{camera: CameraState; children: React.ReactNode}> = ({camera, children}) => {
	return (
		<AbsoluteFill style={{perspective: 1400, perspectiveOrigin: '50% 45%', overflow: 'hidden'}}>
			<AbsoluteFill
				style={{
					transformStyle: 'preserve-3d',
					rotate: `x ${camera.rotX}deg`,
				}}
			>
				<AbsoluteFill style={{transformStyle: 'preserve-3d', rotate: `y ${camera.rotY}deg`}}>
					<CameraContext.Provider value={camera}>{children}</CameraContext.Provider>
				</AbsoluteFill>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Parallax layer: zoom and pan are scaled by depth. */
export const CameraLayer: React.FC<{depth: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	depth,
	children,
	style,
}) => {
	const cam = React.useContext(CameraContext);
	const z = 1 + (cam.zoom - 1) * (0.35 + depth * 0.65);
	const pulse = 1 + (cam.pulse ?? 0) * 0.03 * Math.min(1, depth);
	return (
		<AbsoluteFill
			style={{
				scale: String(z * pulse),
				translate: `${cam.x * (0.3 + depth * 0.7)}px ${cam.y * (0.3 + depth * 0.7)}px`,
				...style,
			}}
		>
			{children}
		</AbsoluteFill>
	);
};
