import beatmap from '../data/beatmap.json';

export type Hit = {frame: number; strength: number; kind?: string};
export type Section = {name: string; startFrame: number; endFrame: number};

export const BEATMAP = beatmap as {
	fps: number;
	durationInFrames: number;
	bpm: number;
	sections: Section[];
	breaks: Section[];
	hits: Hit[];
	peak: {frame: number};
	secondaryPeak: {frame: number};
	energy: number[];
};

export const HITS = BEATMAP.hits;
export const PEAK = BEATMAP.peak.frame;
export const DURATION = BEATMAP.durationInFrames;

/** Section that contains an absolute frame. */
export const sectionOf = (frame: number): Section =>
	BEATMAP.sections.find((s) => frame >= s.startFrame && frame < s.endFrame) ??
	BEATMAP.sections[BEATMAP.sections.length - 1];

export const section = (name: string): Section => {
	const s = BEATMAP.sections.find((x) => x.name === name);
	if (!s) throw new Error(`Unknown section ${name}`);
	return s;
};

/** Normalized (0..1) loudness at an absolute frame, linearly interpolated. */
export const energyAt = (frame: number): number => {
	const e = BEATMAP.energy;
	const f = Math.max(0, Math.min(e.length - 1, frame));
	const i = Math.floor(f);
	const t = f - i;
	return e[i] * (1 - t) + (e[Math.min(i + 1, e.length - 1)] ?? 0) * t;
};

/** Hits with at least `min` strength inside [from, to). */
export const hitsIn = (from: number, to: number, min = 0): Hit[] =>
	HITS.filter((h) => h.frame >= from && h.frame < to && h.strength >= min);

/** The strongest hit in [from, to); `rank` 1 = second strongest, etc. */
export const strongestHitIn = (from: number, to: number, rank = 0): Hit => {
	const list = [...hitsIn(from, to)].sort((a, b) => b.strength - a.strength);
	return list[Math.min(rank, list.length - 1)];
};

/** The hit closest to a frame (optionally with a minimum strength). */
export const hitNear = (frame: number, min = 0): Hit =>
	HITS.filter((h) => h.strength >= min).reduce((best, h) =>
		Math.abs(h.frame - frame) < Math.abs(best.frame - frame) ? h : best,
	);

/** First hit at/after `frame` with at least `min` strength. */
export const nextHit = (frame: number, min = 0): Hit =>
	HITS.find((h) => h.frame >= frame && h.strength >= min) ?? HITS[HITS.length - 1];

/**
 * Envelope 0..1 that jumps on every hit >= min and decays over `decay` frames.
 * Zero away from hits: reactions never happen off-beat.
 */
export const hitPulse = (frame: number, min = 0.5, decay = 8): number => {
	let v = 0;
	for (const h of HITS) {
		if (h.strength < min) continue;
		const d = frame - h.frame;
		if (d < 0 || d > decay) continue;
		const env = Math.pow(1 - d / decay, 2) * h.strength;
		v = Math.max(v, env);
	}
	return v;
};

/* ------------------------------------------------------------------ */
/* Edit decision list — every cut is derived from the music analysis. */
/* ------------------------------------------------------------------ */

const breakEnd = (i: number) => BEATMAP.breaks[i].endFrame;

export const CUTS = {
	// Light iris opens into the owl on the first big hit of phrase 2.
	toOwl: strongestHitIn(section('frase2').startFrame, section('frase2').startFrame + 10).frame,
	// Dip-to-black inside the musical gaps, landing on the hit after each gap.
	toScales: hitNear(breakEnd(2), 0.5).frame,
	toThemis: hitNear(breakEnd(3), 0.5).frame,
	// The logo lands exactly on the peak.
	toLogo: PEAK,
	toClose: section('cierre_cola').startFrame,
};

export const TRANSITION = {
	iris: 14,
	dip: 6,
};

/** Key story beats inside each scene (absolute frames). */
export const MOMENTS = {
	sweep: nextHit(section('frase1_arranque').startFrame - 2, 0.5).frame,
	owlEyes: strongestHitIn(CUTS.toOwl + 1, CUTS.toScales - 2).frame,
	scalesBalance: strongestHitIn(CUTS.toScales + 1, CUTS.toThemis - 2).frame,
	themisRays: strongestHitIn(CUTS.toThemis + 1, PEAK - 1).frame,
	themisSword: strongestHitIn(CUTS.toThemis + 1, PEAK - 1, 1).frame,
	logoShine: strongestHitIn(CUTS.toClose + 20, DURATION).frame,
};
