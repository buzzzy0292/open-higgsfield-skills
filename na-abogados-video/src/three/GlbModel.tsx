import React, {Suspense, useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useGLTF} from '@react-three/drei';
import {continueRender, delayRender} from 'remotion';

/** Holds the Remotion render while a GLB is loading. */
const Hold: React.FC = () => {
	useEffect(() => {
		const h = delayRender('Loading GLB model');
		return () => continueRender(h);
	}, []);
	return null;
};

const Inner: React.FC<{src: string; material?: THREE.Material; height: number}> = ({src, material, height}) => {
	const {scene} = useGLTF(src);
	const obj = useMemo(() => {
		const c = scene.clone(true);
		// normalise: stand on y=0, centred, given height
		const box = new THREE.Box3().setFromObject(c);
		const size = box.getSize(new THREE.Vector3());
		const k = height / Math.max(1e-6, size.y);
		c.scale.setScalar(k);
		const box2 = new THREE.Box3().setFromObject(c);
		const ctr = box2.getCenter(new THREE.Vector3());
		c.position.set(-ctr.x, -box2.min.y, -ctr.z);
		c.traverse((o) => {
			const m = o as THREE.Mesh;
			if (m.isMesh) {
				m.castShadow = true;
				m.receiveShadow = true;
				if (material) m.material = material;
			}
		});
		return c;
	}, [scene, material, height]);
	return <primitive object={obj} />;
};

/** A GLB from public/, normalised to `height` world units, optionally re-materialed. */
export const GlbModel: React.FC<{src: string; material?: THREE.Material; height: number}> = (p) => (
	<Suspense fallback={<Hold />}>
		<Inner {...p} />
	</Suspense>
);
