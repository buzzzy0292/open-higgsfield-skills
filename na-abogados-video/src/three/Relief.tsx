import React, {useMemo} from 'react';
import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import type {Art} from './art/types';

type Built = {geometry: THREE.BufferGeometry; tag?: string; fill: boolean};

/**
 * Turns 2D line art into real 3D relief: every stroke becomes a gold tube
 * resting on the surface, every filled shape a bevelled inlay.
 * Built once, then lit and reflected like any other object.
 */
const build = (art: Art, size: number, lift: number): Built[] => {
	const s = size / art.height;
	const [cx, cy] = art.center;
	const out: Built[] = [];
	const loader = new SVGLoader();
	for (const p of art.paths) {
		const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${p.d}"/></svg>`);
		const radius = (0.9 + p.w * 0.62) * s * 1.6;
		for (const path of data.paths) {
			if (p.fill) {
				for (const shape of SVGLoader.createShapes(path)) {
					const g = new THREE.ExtrudeGeometry(shape, {depth: 2, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.6, bevelSegments: 3, curveSegments: 24});
					g.translate(-cx, -cy, 0);
					g.scale(s, -s, s);
					g.translate(0, 0, lift);
					g.computeVertexNormals();
					out.push({geometry: g, tag: p.tag, fill: true});
				}
			}
			for (const sub of path.subPaths) {
				const pts = sub.getPoints(24);
				if (pts.length < 2) continue;
				const closed = pts[0].distanceTo(pts[pts.length - 1]) < 0.5;
				const v3 = pts.map((q) => new THREE.Vector3((q.x - cx) * s, -(q.y - cy) * s, lift + radius * 0.35));
				if (closed) v3.pop();
				const curve = new THREE.CatmullRomCurve3(v3, closed, 'centripetal', 0.2);
				const len = curve.getLength();
				const segs = Math.max(8, Math.min(400, Math.round((len / s) * 0.35)));
				const g = new THREE.TubeGeometry(curve, segs, radius, 8, closed);
				out.push({geometry: g, tag: p.tag, fill: false});
				if (!closed) {
					// round end caps
					for (const end of [v3[0], v3[v3.length - 1]]) {
						const cap = new THREE.SphereGeometry(radius, 10, 8);
						cap.translate(end.x, end.y, end.z);
						out.push({geometry: cap, tag: p.tag, fill: false});
					}
				}
			}
		}
	}
	return out;
};

export const Relief: React.FC<{
	art: Art;
	size: number;
	material: THREE.Material;
	/** optional per-tag material override (e.g. pupils, sword) */
	tagMaterials?: Record<string, THREE.Material>;
	lift?: number;
}> = ({art, size, material, tagMaterials, lift = 0}) => {
	const parts = useMemo(() => build(art, size, lift), [art, size, lift]);
	return (
		<group>
			{parts.map((p, i) => (
				<mesh key={i} geometry={p.geometry} material={(p.tag && tagMaterials?.[p.tag]) || material} castShadow receiveShadow />
			))}
		</group>
	);
};
