import {useThree} from '@react-three/fiber';
import {useEffect} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';

/**
 * Remotion advances the R3F canvas once per frame. Post-processing and
 * environment maps mount (and register their render callbacks) after that
 * first advance, so the captured frame would be empty. Mount this as the
 * LAST child of <ThreeCanvas>: it re-advances after everything is ready,
 * and holds the screenshot until it has.
 */
export const SettleRender: React.FC<{passes?: number}> = ({passes = 2}) => {
	const frame = useCurrentFrame();
	const advance = useThree((s) => s.advance);
	useEffect(() => {
		const handle = delayRender('Settling three.js frame');
		let n = 0;
		let raf = 0;
		const tick = () => {
			advance(performance.now());
			n++;
			if (n < passes) raf = requestAnimationFrame(tick);
			else continueRender(handle);
		};
		raf = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(raf);
			continueRender(handle);
		};
	}, [frame, advance, passes]);
	return null;
};
