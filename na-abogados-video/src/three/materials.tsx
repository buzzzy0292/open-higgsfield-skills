import React, {useMemo} from 'react';
import * as THREE from 'three';
import {blackMarble, microRoughness, whiteMarble} from './textures';

export const GOLD = '#c9a24a';

export const useGold = (roughness = 0.24, seed = 'gold') =>
	useMemo(() => {
		const rough = microRoughness(seed, 256, roughness, 0.1);
		return new THREE.MeshPhysicalMaterial({
			color: new THREE.Color(GOLD),
			metalness: 1,
			roughness: 1,
			roughnessMap: rough,
			envMapIntensity: 1.2,
		});
	}, [roughness, seed]);

export const useSteel = () =>
	useMemo(
		() =>
			new THREE.MeshPhysicalMaterial({
				color: new THREE.Color('#9aa0a8'),
				metalness: 1,
				roughness: 1,
				roughnessMap: microRoughness('steel', 256, 0.42, 0.08),
			}),
		[],
	);

export const useBlackMarble = (seed = 'bm', repeat: [number, number] = [1, 1]) =>
	useMemo(() => {
		const map = blackMarble(seed).clone();
		map.repeat.set(repeat[0], repeat[1]);
		map.needsUpdate = true;
		return new THREE.MeshPhysicalMaterial({
			map,
			roughness: 0.28,
			metalness: 0,
			clearcoat: 0.35,
			clearcoatRoughness: 0.28,
		});
	}, [seed, repeat[0], repeat[1]]);

export const useWhiteMarble = (seed = 'wm', repeat: [number, number] = [1, 1]) =>
	useMemo(() => {
		const map = whiteMarble(seed).clone();
		map.repeat.set(repeat[0], repeat[1]);
		map.needsUpdate = true;
		return new THREE.MeshPhysicalMaterial({
			map,
			roughness: 0.4,
			metalness: 0,
			clearcoat: 0.25,
			clearcoatRoughness: 0.35,
			sheen: 0.2,
			sheenColor: new THREE.Color('#fff4e6'),
		});
	}, [seed, repeat[0], repeat[1]]);

/** Dark, satin floor: reflects a little, never becomes a lit stage. */
export const useFloor = (seed = 'floor') =>
	useMemo(() => {
		const map = blackMarble(seed).clone();
		map.repeat.set(2, 2);
		map.needsUpdate = true;
		return new THREE.MeshPhysicalMaterial({map, color: new THREE.Color('#3a3a3a'), roughness: 0.5, metalness: 0, clearcoat: 0.2, clearcoatRoughness: 0.4});
	}, [seed]);

export const Prim: React.FC<{material: THREE.Material; children: React.ReactNode} & React.ComponentProps<'mesh'>> = ({
	material,
	children,
	...rest
}) => (
	<mesh material={material} castShadow receiveShadow {...rest}>
		{children}
	</mesh>
);
