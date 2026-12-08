import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {noise3D} from '@remotion/noise';

/** A few sober dust motes floating in the light (deterministic). */
export const Dust: React.FC<{frame: number; count?: number; seed: string; box: [number, number, number]; center?: [number, number, number]; opacity?: number}> = ({
	frame,
	count = 36,
	seed,
	box,
	center = [0, 0, 0],
	opacity = 0.7,
}) => {
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color('#ffdca0'), transparent: true, opacity, toneMapped: false}), [opacity]);
	const geo = useMemo(() => new THREE.SphereGeometry(1, 6, 6), []);
	return (
		<group position={center}>
			{new Array(count).fill(0).map((_, i) => {
				const r = (k: string) => random(`${seed}${i}${k}`);
				const t = frame * 0.004;
				const x = (r('x') - 0.5) * box[0] + noise3D(seed + 'x', i, t, 0) * 0.25;
				const y = (r('y') - 0.5) * box[1] + noise3D(seed + 'y', i, t, 0) * 0.25 - frame * 0.0012;
				const z = (r('z') - 0.5) * box[2];
				const size = 0.004 + r('s') * 0.008;
				return <mesh key={i} geometry={geo} material={mat} position={[x, y, z]} scale={size} />;
			})}
		</group>
	);
};
