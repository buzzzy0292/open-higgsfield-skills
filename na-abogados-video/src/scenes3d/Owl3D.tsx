import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../three/Stage';
import {Spot} from '../three/Spot';
import {Dust} from '../three/Dust';
import {Relief} from '../three/Relief';
import {GlbModel} from '../three/GlbModel';
import {OWL_ART} from '../three/art/owl';
import {GOLD, useBlackMarble, useGold} from '../three/materials';
import {clamp} from '../lib/palette';
import {CUTS, MOMENTS} from '../lib/timing';

/** 2 · SABIDURÍA — a black-marble seal with the owl in gold relief. Its eyes catch the light on the beat. */
export const Owl3D: React.FC<{start: number; hdri?: string; model?: string}> = ({start, hdri, model}) => {
	const abs = useCurrentFrame() + start;
	const {fps} = useVideoConfig();
	const gold = useGold(0.24, 'owl');
	const marble = useBlackMarble('seal', [0.7, 0.35]);
	const eyesAt = MOMENTS.owlEyes;
	const pupil = useMemo(
		() => new THREE.MeshPhysicalMaterial({color: new THREE.Color(GOLD), metalness: 1, roughness: 0.12, emissive: new THREE.Color('#ffb84a'), emissiveIntensity: 0}),
		[],
	);
	const ignite = abs < eyesAt ? 0 : spring({frame: abs - eyesAt, fps, config: {damping: 200}, durationInFrames: 10});
	pupil.emissiveIntensity = ignite * 1.6;
	const t0 = CUTS.toOwl;
	const end = CUTS.toScales;
	const t = interpolate(abs, [start, end], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
	const appear = interpolate(abs, [start, t0 + 14], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
	// the seal turns a few degrees so the relief catches light; push-in is slow and continuous
	const rotY = interpolate(t, [0, 1], [-0.32, 0.06]);
	const camZ = 14.2 - t * 1.9;
	// a raking light crosses the relief exactly on the eye hit
	const rake = interpolate(abs, [eyesAt - 3, eyesAt + 22], [-3.5, 3.5], {...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1)});
	const rakeI = interpolate(abs, [eyesAt - 3, eyesAt, eyesAt + 18, eyesAt + 28], [0, 45, 30, 0], clamp);
	return (
		<Stage cam={{position: [0.15, 0.3, camZ], target: [0, 0.1, 0], focal: 85, bokeh: 2.4}} envIntensity={0.45 * appear} hdri={hdri} bloom={0.4}>
			<group rotation-y={rotY} rotation-x={-0.06}>
				{model ? (
					<group position={[0, -1.1, 0]}>
						<GlbModel src={model} material={gold} height={2.2} />
					</group>
				) : (
					<group>
						{/* seal disc */}
						<mesh material={marble} rotation-x={Math.PI / 2} castShadow receiveShadow>
							<cylinderGeometry args={[1.18, 1.18, 0.16, 128]} />
						</mesh>
						<mesh material={gold} position={[0, 0, 0]}>
							<torusGeometry args={[1.18, 0.045, 24, 160]} />
						</mesh>
						<mesh material={gold} position={[0, 0, 0.082]}>
							<torusGeometry args={[1.06, 0.008, 10, 160]} />
						</mesh>
						<group position={[0, -0.02, 0.08]}>
							<Relief art={OWL_ART} size={1.62} material={gold} tagMaterials={{pupil}} />
						</group>
					</group>
				)}
			</group>
			{/* lighting: soft warm key (left-top), strong gold rim from behind, minimal fill */}
			<Spot position={[-3, 3.2, 4]} target={[0, 0, 0]} angle={0.45} penumbra={1} intensity={70 * appear} decay={1.6} color="#ffe6c4" shadows />
			<Spot position={[2.8, 2.6, -3.2]} target={[0, 0.2, 0]} angle={0.6} penumbra={0.8} intensity={90 * appear} decay={1.6} color="#ffb347" />
			<pointLight position={[3, -1.5, 3]} intensity={3 * appear} color="#ffe9cc" />
			<Spot position={[rake, 1.6, 0.55]} target={[rake * 0.1, -0.2, 0]} angle={0.5} penumbra={1} intensity={rakeI} decay={1.4} color="#fff3dc" />
			<Dust frame={abs} seed="owl" count={14} box={[3, 3.5, 2.5]} center={[0, 0.2, 1]} opacity={0.35 * appear} />
		</Stage>
	);
};
