// Render review stills of key frames. Usage: node scripts/stills.mjs [scale] [frames...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const scale = Number(process.argv[2] ?? 0.5);
const frames = process.argv.slice(3).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'NAPromo', inputProps: {}, browserExecutable, chromiumOptions: {gl: 'angle'}});
for (const frame of frames) {
	const output = `out/stills/f${String(frame).padStart(3, '0')}.png`;
	await renderStill({serveUrl, composition, frame, output, scale, inputProps: {}, browserExecutable, chromiumOptions: {gl: 'angle'}, timeoutInMilliseconds: 120000});
	console.log('rendered', output);
}
