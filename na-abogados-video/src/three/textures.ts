import * as THREE from 'three';
import {createNoise2D, type NoiseFunction2D} from 'simplex-noise';
import {random} from 'remotion';

// One seeded simplex generator per seed (building it per call is very slow).
const gens = new Map<string, NoiseFunction2D>();
const noise2D = (seed: string, x: number, y: number) => {
	let g = gens.get(seed);
	if (!g) {
		let n = 0;
		g = createNoise2D(() => random(`${seed}-${n++}`));
		gens.set(seed, g);
	}
	return g(x, y);
};

/**
 * Procedural, deterministic textures (seeded noise, no network, no files).
 * Generated once per canvas and cached.
 */
const cache = new Map<string, THREE.Texture>();

const fbm = (seed: string, x: number, y: number, oct = 5) => {
	let v = 0;
	let a = 0.5;
	let f = 1;
	for (let i = 0; i < oct; i++) {
		v += a * noise2D(`${seed}${i}`, x * f, y * f);
		f *= 2.03;
		a *= 0.5;
	}
	return v;
};

const make = (key: string, w: number, h: number, px: (u: number, v: number) => [number, number, number], srgb: boolean) => {
	const hit = cache.get(key);
	if (hit) return hit;
	const t0 = performance.now();
	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d')!;
	const img = ctx.createImageData(w, h);
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			const [r, g, b] = px(x / w, y / h);
			const i = (y * w + x) * 4;
			img.data[i] = r;
			img.data[i + 1] = g;
			img.data[i + 2] = b;
			img.data[i + 3] = 255;
		}
	}
	ctx.putImageData(img, 0, 0);
	console.log('[tex]', key, Math.round(performance.now() - t0), 'ms');
	const tex = new THREE.CanvasTexture(canvas);
	tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
	tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
	tex.anisotropy = 8;
	tex.needsUpdate = true;
	cache.set(key, tex);
	return tex;
};

/** Marble veins 0..1 at uv: a few broad, soft veins with fine secondary cracks. */
const vein = (seed: string, u: number, v: number, scale: number) => {
	const t = fbm(seed, u * scale * 0.7, v * scale * 0.45, 4);
	const m = Math.sin((u * 1.3 + v * 0.7 + t * 1.6) * Math.PI * 2);
	const broad = Math.pow(1 - Math.abs(m), 7) * 0.8;
	const t2 = fbm(seed + 'b', u * scale * 1.2, v * scale * 0.9, 4);
	const m2 = Math.sin((u * 2.4 - v * 1.1 + t2 * 2.2) * Math.PI * 2);
	const crack = Math.pow(1 - Math.abs(m2), 22) * 0.35;
	const cloud = 0.5 + 0.5 * fbm(seed + 'c', u * 1.6, v * 1.6, 3);
	return {v: Math.min(1, broad + crack), cloud};
};

export const blackMarble = (seed = 'bm', size = 512) =>
	make(`bm-${seed}-${size}`, size, size * 2, (u, v) => {
		const {v: k, cloud} = vein(seed, u, v, 2.2);
		const base = 9 + cloud * 8;
		const c = base + k * 38;
		return [c * 1.02, c, c * 0.95];
	}, true);

export const whiteMarble = (seed = 'wm', size = 512) =>
	make(`wm-${seed}-${size}`, size, size * 2, (u, v) => {
		const {v: k, cloud} = vein(seed, u, v, 1.8);
		const base = 214 + cloud * 12;
		const c = base - k * k * 30;
		return [c, c * 0.985, c * 0.96];
	}, true);

/** Roughness micro-variation for metals: mid grey ~roughness with subtle brushing. */
export const microRoughness = (seed = 'mr', size = 256, base = 0.25, amount = 0.08) =>
	make(`mr-${seed}-${size}-${base}-${amount}`, size, size, (u, v) => {
		const n = fbm(seed, u * 18, v * 3, 4) * 0.6 + fbm(seed + 'f', u * 90, v * 90, 2) * 0.4;
		const r = Math.max(0, Math.min(1, base + n * amount));
		const g = Math.round(r * 255);
		return [g, g, g];
	}, false);

/** Soft radial glow sprite (for back halos). */
export const radialGlow = (key = 'glow', size = 256) =>
	make(`rg-${key}-${size}`, size, size, (u, v) => {
		const d = Math.hypot(u - 0.5, v - 0.5) * 2;
		const a = Math.max(0, 1 - d);
		const k = Math.pow(a, 2.2);
		return [255 * k, 214 * k, 150 * k];
	}, true);
