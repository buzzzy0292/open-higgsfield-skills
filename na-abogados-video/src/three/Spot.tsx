import React, {useMemo} from 'react';
import * as THREE from 'three';

/** SpotLight whose target lives in the scene graph (so aiming actually works). */
export const Spot: React.FC<
	{target: [number, number, number]; shadows?: boolean} & Omit<React.ComponentProps<'spotLight'>, 'target' | 'shadow'>
> = ({target, shadows = false, ...props}) => {
	const t = useMemo(() => new THREE.Object3D(), []);
	t.position.set(...target);
	return (
		<>
			<primitive object={t} />
			<spotLight target={t} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} {...props} />
		</>
	);
};
