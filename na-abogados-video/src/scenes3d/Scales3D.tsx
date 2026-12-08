import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../three/Stage';
import {Spot} from '../three/Spot';
import {Dust} from '../three/Dust';
import {GlbModel} from '../three/GlbModel';
import {useBlackMarble, useFloor, useGold} from '../three/materials';
import {clamp} from '../lib/palette';
import {CUTS, MOMENTS} from '../lib/timing';

const lathe = (pts: [number, number][], segs = 96) =>
	new THREE.LatheGeometry(
		pts.map(([x, y]) => new THREE.Vector2(x, y)),
		segs,
	);

const PIVOT_Y = 2.62;
const ARM = 0.92;
const DROP = 1.05;

/** Hand-built scales of justice (real geometry, gold PBR). `tilt` in degrees. */
const ScalesModel: React.FC<{tilt: number; gold: THREE.Material; marble: THREE.Material}> = ({tilt, gold, marble}) => {
	const geo = useMemo(() => {
		const column = lathe([
			[0, 0], [0.17, 0], [0.17, 0.04], [0.12, 0.1], [0.075, 0.24], [0.058, 0.6], [0.05, 1.15], [0.062, 1.42],
			[0.105, 1.5], [0.105, 1.54], [0.064, 1.62], [0.046, 2.12], [0.07, 2.2], [0.07, 2.24], [0, 2.26],
		]);
		const finial = lathe([[0, 0], [0.05, 0.02], [0.035, 0.08], [0.012, 0.2], [0, 0.26]]);
		const bowl = lathe(
			new Array(24).fill(0).map((_, i) => {
				const a = (i / 23) * (Math.PI / 2);
				return [Math.sin(a) * 0.36, (1 - Math.cos(a)) * 0.14] as [number, number];
			}),
		);
		const beamCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-ARM, -0.015, 0), new THREE.Vector3(0, 0.07, 0), new THREE.Vector3(ARM, -0.015, 0));
		const beam = new THREE.TubeGeometry(beamCurve, 120, 0.028, 16, false);
		const beamTop = new THREE.TubeGeometry(
			new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.42, 0.06, 0), new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(0.42, 0.06, 0)),
			60,
			0.012,
			10,
			false,
		);
		const link = new THREE.TorusGeometry(0.016, 0.0045, 8, 20);
		return {column, finial, bowl, beam, beamTop, link};
	}, []);
	const rad = (tilt * Math.PI) / 180;
	const ends = [-1, 1].map((s) => new THREE.Vector3(s * ARM * Math.cos(rad), PIVOT_Y + s * ARM * Math.sin(rad), 0));
	const chain = (from: THREE.Vector3, to: THREE.Vector3, key: string) => {
		const n = Math.round(from.distanceTo(to) / 0.026);
		const dir = to.clone().sub(from);
		return new Array(n).fill(0).map((_, i) => {
			const p = from.clone().add(dir.clone().multiplyScalar((i + 0.5) / n));
			const yaw = Math.atan2(dir.x, dir.z);
			return <mesh key={`${key}${i}`} geometry={geo.link} material={gold} position={p} rotation={[Math.PI / 2 - Math.atan2(dir.y, Math.hypot(dir.x, dir.z)), yaw + (i % 2 ? Math.PI / 2 : 0), 0]} castShadow />;
		});
	};
	return (
		<group>
			{/* stepped black-marble plinth with gold band */}
			<mesh material={marble} position={[0, 0.07, 0]} castShadow receiveShadow>
				<cylinderGeometry args={[0.78, 0.82, 0.14, 96]} />
			</mesh>
			<mesh material={marble} position={[0, 0.19, 0]} castShadow receiveShadow>
				<cylinderGeometry args={[0.58, 0.62, 0.1, 96]} />
			</mesh>
			<mesh material={gold} position={[0, 0.245, 0]} rotation-x={Math.PI / 2} castShadow>
				<torusGeometry args={[0.52, 0.016, 12, 120]} />
			</mesh>
			<mesh geometry={geo.column} material={gold} position={[0, 0.24, 0]} castShadow receiveShadow />
			<mesh material={gold} position={[0, PIVOT_Y, 0]} castShadow>
				<sphereGeometry args={[0.072, 32, 24]} />
			</mesh>
			<mesh geometry={geo.finial} material={gold} position={[0, PIVOT_Y + 0.06, 0]} castShadow />
			{/* beam */}
			<group position={[0, PIVOT_Y, 0]} rotation-z={rad}>
				<mesh geometry={geo.beam} material={gold} castShadow />
				<mesh geometry={geo.beamTop} material={gold} castShadow />
				{[-1, 1].map((s) => (
					<group key={s} position={[s * ARM, -0.015, 0]}>
						<mesh material={gold} castShadow>
							<sphereGeometry args={[0.045, 24, 16]} />
						</mesh>
						<mesh material={gold} position={[0, -0.06, 0]} castShadow>
							<torusGeometry args={[0.028, 0.007, 10, 24]} />
						</mesh>
					</group>
				))}
			</group>
			{/* hanging pans (always vertical) */}
			{ends.map((e, i) => {
				const hook = e.clone().add(new THREE.Vector3(0, -0.09, 0));
				const rimY = hook.y - DROP;
				const rim = [0, 1, 2].map((k) => {
					const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
					return new THREE.Vector3(hook.x + Math.cos(a) * 0.33, rimY, Math.sin(a) * 0.33);
				});
				return (
					<group key={i}>
						{rim.map((r, k) => chain(hook, r, `c${i}${k}`))}
						<mesh geometry={geo.bowl} position={[hook.x, rimY - 0.14, 0]} castShadow receiveShadow>
							<meshPhysicalMaterial attach="material" color="#c9a24a" metalness={1} roughness={0.22} side={THREE.DoubleSide} />
						</mesh>
						<mesh material={gold} position={[hook.x, rimY, 0]} rotation-x={Math.PI / 2} castShadow>
							<torusGeometry args={[0.36, 0.012, 12, 120]} />
						</mesh>
					</group>
				);
			})}
		</group>
	);
};

/** 3 · JUSTICIA — the scales swing and settle exactly on the beat. */
export const Scales3D: React.FC<{start: number; hdri?: string; model?: string}> = ({start, hdri, model}) => {
	const abs = useCurrentFrame() + start;
	const {fps} = useVideoConfig();
	const gold = useGold(0.24, 'scales');
	const marble = useBlackMarble('plinth', [1, 0.4]);
	const floor = useFloor('floor2');
	const bal = MOMENTS.scalesBalance;
	const end = CUTS.toThemis;
	const swing = (f: number) => -interpolate(f, [start, bal], [9, 5], clamp) * Math.cos((f - start) * 0.17);
	const settle = spring({frame: abs - bal, fps, config: {damping: 11, stiffness: 120, mass: 0.9}});
	const tilt = abs < bal ? swing(abs) : swing(bal) * (1 - settle);
	const t = interpolate(abs, [start, end], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
	const ang = interpolate(t, [0, 1], [-0.42, 0.18]);
	const R = 8.6 - t * 0.6;
	const glint = interpolate(abs, [bal - 1, bal + 2, bal + 20], [0, 1, 0], clamp);
	const glintX = interpolate(abs, [bal, bal + 20], [-2.5, 2.5], clamp);
	return (
		<Stage cam={{position: [Math.sin(ang) * R, 1.25 + t * 0.35, Math.cos(ang) * R], target: [0, 1.55, 0], focal: 50, bokeh: 2.4}} envIntensity={0.5} hdri={hdri} bloom={0.6}>
			{model ? <GlbModel src={model} material={gold} height={3.05} /> : <ScalesModel tilt={tilt} gold={gold} marble={marble} />}
			<mesh material={floor} rotation-x={-Math.PI / 2} receiveShadow>
				<planeGeometry args={[40, 40]} />
			</mesh>
			<Spot position={[-2.5, 6.5, 3.5]} target={[0, 1.9, 0]} angle={0.26} penumbra={1} intensity={80} decay={1.5} color="#ffe8c8" shadows />
			<Spot position={[3.2, 3.2, -4]} target={[0, 2.2, 0]} angle={0.3} penumbra={0.7} intensity={200} decay={1.5} color="#ffb347" />
			<Spot position={[-3.5, 2.6, -3.5]} target={[0, 2, 0]} angle={0.3} penumbra={0.8} intensity={110} decay={1.5} color="#ffc56b" />
			<pointLight position={[0, 1, 5]} intensity={2} color="#ffeedd" />
			<Spot position={[glintX, 3, 3]} target={[0, 2.4, 0]} angle={0.25} penumbra={1} intensity={glint * 120} decay={1.4} color="#fff6e6" />
			<Dust frame={abs} seed="scales" count={14} box={[4, 3.5, 3]} center={[0, 1.8, 0.5]} opacity={0.3} />
		</Stage>
	);
};
