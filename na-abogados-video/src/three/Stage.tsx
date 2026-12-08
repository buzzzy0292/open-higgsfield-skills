import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {Environment, Lightformer, PerspectiveCamera} from '@react-three/drei';
import {Bloom, BrightnessContrast, ChromaticAberration, DepthOfField, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import {SettleRender} from './SettleRender';

export type Cam = {
	position: [number, number, number];
	target: [number, number, number];
	/** lens focal length in mm (full-frame, portrait) */
	focal: number;
	/** world distance to keep in focus; defaults to |position-target| */
	focus?: number;
	/** depth of field strength (bokeh scale) */
	bokeh?: number;
};

/** Vertical FOV for a full-frame lens shot in portrait (36mm tall sensor). */
export const fovFor = (focal: number) => (2 * Math.atan(36 / (2 * focal)) * 180) / Math.PI;

const CameraRig: React.FC<{cam: Cam}> = ({cam}) => {
	const ref = React.useRef<THREE.PerspectiveCamera>(null);
	React.useLayoutEffect(() => {
		ref.current?.lookAt(...cam.target);
		ref.current?.updateProjectionMatrix();
	});
	return <PerspectiveCamera ref={ref} makeDefault fov={fovFor(cam.focal)} position={cam.position} near={0.05} far={80} />;
};

/**
 * Studio environment: soft boxes rendered into a cube map, so metal has
 * something real to reflect while the visible background stays black.
 * Pass `hdri` (path in public/) to use an .hdr file instead.
 */
export const StudioEnvironment: React.FC<{intensity: number; hdri?: string; rotation?: number}> = ({intensity, hdri, rotation = 0}) => {
	if (hdri) {
		return <Environment files={hdri} environmentIntensity={intensity} environmentRotation={[0, rotation, 0]} />;
	}
	return (
		<Environment resolution={512} environmentIntensity={intensity} environmentRotation={[0, rotation, 0]}>
			<color attach="background" args={['#000000']} />
			{/* large warm key softbox, above-front */}
			<Lightformer form="rect" intensity={2.2} color="#fff1db" position={[0, 4, 5]} rotation-x={-Math.PI / 4} scale={[9, 3, 1]} />
			{/* tall gold strip lights behind-left / behind-right (rim reflections) */}
			<Lightformer form="rect" intensity={5} color="#ffc76b" position={[-5, 1.5, -3]} rotation-y={Math.PI / 3} scale={[0.6, 9, 1]} />
			<Lightformer form="rect" intensity={3.5} color="#ffd590" position={[5, 1, -3]} rotation-y={-Math.PI / 3} scale={[0.5, 9, 1]} />
			{/* faint cool kicker for metal contrast */}
			<Lightformer form="rect" intensity={0.5} color="#cfd8ff" position={[6, -1, 3]} rotation-y={-Math.PI / 2} scale={[3, 3, 1]} />
			{/* floor bounce */}
			<Lightformer form="rect" intensity={0.25} color="#ffe2b0" position={[0, -4, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
		</Environment>
	);
};

/** One shared look for every 3D shot: ACES, gentle grade, gold-only bloom, DOF, lens. */
export const Stage: React.FC<{cam: Cam; envIntensity: number; hdri?: string; bloom?: number; children: React.ReactNode; exposure?: number}> = ({
	cam,
	envIntensity,
	hdri,
	bloom = 0.55,
	children,
}) => {
	const {width, height} = useVideoConfig();
	const dx = cam.position[0] - cam.target[0];
	const dy = cam.position[1] - cam.target[1];
	const dz = cam.position[2] - cam.target[2];
	const focus = cam.focus ?? Math.sqrt(dx * dx + dy * dy + dz * dz);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<ThreeCanvas
				width={width}
				height={height}
				shadows
				dpr={1}
				gl={{toneMapping: THREE.NoToneMapping, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true, antialias: false}}
			>
				<color attach="background" args={['#000000']} />
				<CameraRig cam={cam} />
				<StudioEnvironment intensity={envIntensity} hdri={hdri} />
				{children}
				<EffectComposer multisampling={0}>
					<DepthOfField worldFocusDistance={focus} worldFocusRange={Math.max(0.6, focus * 0.28)} bokehScale={cam.bokeh ?? 3} />
					<Bloom intensity={bloom} luminanceThreshold={1.05} luminanceSmoothing={0.2} mipmapBlur radius={0.65} />
					<ChromaticAberration offset={new THREE.Vector2(0.0007, 0.0004)} radialModulation modulationOffset={0.45} />
					<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
					<HueSaturation saturation={-0.1} />
					<BrightnessContrast brightness={0} contrast={0.06} />
					<Vignette darkness={0.62} offset={0.28} />
				</EffectComposer>
				<SettleRender passes={3} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
