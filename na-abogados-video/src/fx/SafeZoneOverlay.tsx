import React from 'react';
import {AbsoluteFill, getRemotionEnvironment} from 'remotion';

/** TikTok/Reels UI safe zones. Visible only in Studio with debug=true, never in renders. */
export const SafeZoneOverlay: React.FC<{debug: boolean}> = ({debug}) => {
	if (!debug || !getRemotionEnvironment().isStudio) return null;
	const z = 'rgba(255,0,80,0.28)';
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 160, background: z}} />
			<div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 420, background: z}} />
			<div style={{position: 'absolute', top: 160, bottom: 420, right: 0, width: 140, background: z}} />
			<div style={{position: 'absolute', top: 160, bottom: 420, left: 0, right: 140, outline: '2px dashed rgba(0,255,180,0.8)'}} />
		</AbsoluteFill>
	);
};
