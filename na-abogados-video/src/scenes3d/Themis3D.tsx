import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {RoundedBox} from '@react-three/drei';
import {Stage} from '../three/Stage';
import {Spot} from '../three/Spot';
import {Dust} from '../three/Dust';
import {Relief} from '../three/Relief';
import {GlbModel} from '../three/GlbModel';
import {THEMIS_ART} from '../three/art/themis';
import {GOLD, useBlackMarble, useGold, useWhiteMarble} from '../three/materials';
import {radialGlow} from '../three/textures';
import {clamp} from '../lib/palette';
import {CUTS, MOMENTS, PEAK, energyAt} from '../lib/timing';

/** 4 · AUTORIDAD — a white-marble stele with Themis in gold relief, seen from below. */
export const Themis3D: React.FC<{start: number; hdri?: string; model?: string}> = ({start, hdri, model}) => {
	const abs = useCurrentFrame() + start;
	const {fps} = useVideoConfig();
	const gold = useGold(0.22, 'themis');
	const white = useWhiteMarble('stele', [1, 1]);
	const black = useBlackMarble('plinth3', [1, 0.3]);
	const raysAt = MOMENTS.themisRays;
	const swordAt = MOMENTS.themisSword;
	const sword = useMemo(
		() => new THREE.MeshPhysicalMaterial({color: new THREE.Color(GOLD), metalness: 1, roughness: 0.14, emissive: new THREE.Color('#ffcc77'), emissiveIntensity: 0}),
		[],
	);
	const halo = useMemo(
		() => new THREE.MeshBasicMaterial({map: radialGlow('themis'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}),
		[],
	);
	const burst = abs >= raysAt ? spring({frame: abs - raysAt, fps, config: {damping: 200}, durationInFrames: 14}) : 0;
	const build = interpolate(abs, [PEAK - 16, PEAK], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	const glint = interpolate(abs, [swordAt - 1, swordAt + 2, swordAt + 16], [0, 1, 0], clamp);
	sword.emissiveIntensity = glint * 1.4;
	halo.opacity = 0.22 + burst * 0.45 * (0.85 + 0.15 * energyAt(abs)) + build * 1.2;
	const t0 = CUTS.toThemis;
	const t = interpolate(abs, [start, PEAK], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
	const appear = interpolate(abs, [start, t0 + 10], [0, 1], clamp);
	const camZ = 7.4 - t * 1.0 - build * 0.25;
	const rim = 1 + burst * 1.2 + build * 2;
	return (
		<Stage cam={{position: [0.25 - t * 0.2, 0.45, camZ], target: [0, 2.15, 0], focal: 50, bokeh: 2.6}} envIntensity={0.35 + 0.2 * burst} hdri={hdri} bloom={0.55 + build * 0.6}>
			{model ? (
				<GlbModel src={model} material={white} height={3.7} />
			) : (
				<group>
					<mesh material={black} position={[0, 0.18, 0]} castShadow receiveShadow>
						<boxGeometry args={[2.2, 0.36, 0.8]} />
					</mesh>
					<mesh material={gold} position={[0, 0.37, 0.401]}>
						<boxGeometry args={[2.2, 0.02, 0.01]} />
					</mesh>
					<RoundedBox args={[1.72, 3.3, 0.34]} radius={0.035} smoothness={4} material={white} position={[0, 2.01, 0]} castShadow receiveShadow />
					{/* cornice */}
					<mesh material={white} position={[0, 3.72, 0]} castShadow receiveShadow>
						<boxGeometry args={[1.9, 0.14, 0.42]} />
					</mesh>
					<mesh material={gold} position={[0, 3.64, 0.211]}>
						<boxGeometry args={[1.9, 0.012, 0.006]} />
					</mesh>
					{/* fine gold frame around the relief */}
					{[
						[0, 3.48, 1.5, 0.012],
						[0, 0.54, 1.5, 0.012],
						[-0.75, 2.01, 0.012, 2.95],
						[0.75, 2.01, 0.012, 2.95],
					].map(([x, y, w, h], i) => (
						<mesh key={i} material={gold} position={[x, y, 0.172]}>
							<boxGeometry args={[w, h, 0.01]} />
						</mesh>
					))}
					<group position={[0.02, 1.98, 0.17]}>
						<Relief art={THEMIS_ART} size={2.75} material={gold} tagMaterials={{sword}} />
					</group>
				</group>
			)}
			{/* back halo: the light behind authority */}
			<mesh material={halo} position={[0, 2.6, -1.6]} scale={[7, 7, 1]}>
				<planeGeometry args={[1, 1]} />
			</mesh>
			<Spot position={[-4.2, 4.8, 2.2]} target={[0, 2.1, 0]} angle={0.42} penumbra={1} intensity={(55 + build * 50) * appear} decay={1.5} color="#ffe9cf" shadows />
			<Spot position={[2.6, 4.5, -3]} target={[0, 2.4, 0]} angle={0.5} penumbra={0.8} intensity={170 * rim * appear} decay={1.5} color="#ffb347" />
			<Spot position={[-2.6, 4.2, -3]} target={[0, 2.4, 0]} angle={0.5} penumbra={0.8} intensity={120 * rim * appear} decay={1.5} color="#ffc56b" />
			<pointLight position={[2.5, 0.6, 4]} intensity={0.8 * appear} color="#ffeedd" />
			
			<Dust frame={abs} seed="themis" count={14} box={[3.5, 4, 3]} center={[0, 2.2, 0.8]} opacity={0.3 + 0.2 * burst} />
		</Stage>
	);
};
