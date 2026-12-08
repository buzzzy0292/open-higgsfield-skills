import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Stage} from '../three/Stage';
import {Dust} from '../three/Dust';
import {Spot} from '../three/Spot';
import {useBlackMarble, useFloor, useGold} from '../three/materials';
import {clamp} from '../lib/palette';
import {CUTS, MOMENTS, energyAt} from '../lib/timing';

/** Fluted shaft: cylinder whose radius is modulated around its circumference. */
const useFlutedGeometry = (r: number, h: number) =>
	useMemo(() => {
		const g = new THREE.CylinderGeometry(r, r * 1.04, h, 160, 1, true);
		const p = g.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i);
			const z = p.getZ(i);
			const a = Math.atan2(z, x);
			const k = 1 - 0.035 * Math.pow(0.5 + 0.5 * Math.cos(a * 20), 3);
			p.setX(i, x * k);
			p.setZ(i, z * k);
		}
		g.computeVertexNormals();
		return g;
	}, [r, h]);

const Column: React.FC<{x: number; z: number; marble: THREE.Material; gold: THREE.Material}> = ({x, z, marble, gold}) => {
	const shaft = useFlutedGeometry(0.34, 5.2);
	return (
		<group position={[x, 0, z]}>
			<mesh geometry={shaft} material={marble} position={[0, 2.9, 0]} castShadow receiveShadow />
			{/* base */}
			<mesh material={marble} position={[0, 0.12, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.96, 0.24, 0.96]} />
			</mesh>
			<mesh material={marble} position={[0, 0.32, 0]} castShadow receiveShadow>
				<cylinderGeometry args={[0.42, 0.44, 0.16, 64]} />
			</mesh>
			<mesh material={gold} position={[0, 0.41, 0]} rotation-x={Math.PI / 2} castShadow>
				<torusGeometry args={[0.375, 0.022, 12, 96]} />
			</mesh>
			{/* capital */}
			<mesh material={gold} position={[0, 5.52, 0]} rotation-x={Math.PI / 2} castShadow>
				<torusGeometry args={[0.36, 0.02, 12, 96]} />
			</mesh>
			<mesh material={marble} position={[0, 5.66, 0]} castShadow receiveShadow>
				<cylinderGeometry args={[0.5, 0.36, 0.24, 64]} />
			</mesh>
			<mesh material={marble} position={[0, 5.88, 0]} castShadow receiveShadow>
				<boxGeometry args={[1.08, 0.2, 1.08]} />
			</mesh>
		</group>
	);
};

/** 1 · OSCURIDAD — a dark colonnade; a raking warm light reveals it on the beat. */
export const Hall3D: React.FC<{start: number; hdri?: string}> = ({start, hdri}) => {
	const abs = useCurrentFrame() + start;
	const marble = useBlackMarble('hall', [1, 2]);
	const floor = useFloor('floor');
	const gold = useGold(0.26, 'hall');
	const sweep = MOMENTS.sweep;
	const end = CUTS.toOwl;
	const lit = interpolate(abs, [sweep, sweep + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	// raking light travels across the colonnade once
	const sweepX = interpolate(abs, [sweep - 2, sweep + 26], [-9, 9], {...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1)});
	const sweepI = interpolate(abs, [sweep - 2, sweep + 4, sweep + 22, sweep + 34], [0, 300, 200, 0], clamp);
	const t = interpolate(abs, [0, end], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
	const camZ = 5.2 - t * 1.6;
	const cols: [number, number][] = [];
	for (let i = 0; i < 6; i++) cols.push([-1.7, -i * 2.6], [1.7, -i * 2.6]);
	return (
		<Stage
			cam={{position: [0.35 - t * 0.3, 1.55, camZ], target: [0, 2.6, -9], focal: 50, focus: camZ + 2.6 * 1.2, bokeh: 2.2}}
			envIntensity={0.05 + 0.3 * lit}
			hdri={hdri}
			bloom={0.5}
		>
			{columnsAndFloor(cols, marble, gold, floor)}
			{/* raking sweep */}
			<Spot position={[sweepX, 4.5, 1.5]} target={[sweepX * 0.4, 3.2, -6]} angle={0.55} penumbra={0.9} intensity={sweepI} distance={30} decay={1.6} color="#ffd9a0" shadows />
			{/* the light the hall keeps: deep gold back light + soft top key */}
			<pointLight position={[0, 4.6, -16]} intensity={lit * 150 * (0.85 + 0.15 * energyAt(abs))} distance={40} decay={1.7} color="#ffb04a" />
			<Spot position={[0, 9, -2]} target={[0, 2.5, -10]} angle={0.45} penumbra={1} intensity={lit * 45} decay={1.5} distance={30} color="#fff0d8" shadows />
			<Dust frame={abs} seed="hall" count={18} box={[4, 4, 8]} center={[0, 2.2, -3]} opacity={0.35 * lit} />
		</Stage>
	);
};

const columnsAndFloor = (cols: [number, number][], marble: THREE.Material, gold: THREE.Material, floor: THREE.Material) => (
	<group>
		{cols.map(([x, z]) => (
			<Column key={`${x}${z}`} x={x} z={z} marble={marble} gold={gold} />
		))}
		<mesh material={floor} rotation-x={-Math.PI / 2} receiveShadow>
			<planeGeometry args={[30, 60]} />
		</mesh>
		{/* lintel */}
		{[-1.7, 1.7].map((x) => (
			<mesh key={x} material={marble} position={[x, 6.15, -6.5]} castShadow receiveShadow>
				<boxGeometry args={[1.1, 0.34, 15]} />
			</mesh>
		))}
	</group>
);
