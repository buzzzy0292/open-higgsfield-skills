/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("png"); // PNG frames -> clean gradients and a standard yuv420p output
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// In this cloud container Remotion cannot download its own browser, and the
// full Chromium build glitches on 3D-transformed layers (tiled/duplicated
// frames). Use the pre-installed headless shell when it is present.
import fs from "node:fs";
const HEADLESS_SHELL =
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(HEADLESS_SHELL)) {
  Config.setBrowserExecutable(HEADLESS_SHELL);
}

// WebGL for @remotion/three scenes (software-rendered in this container).
Config.setChromiumOpenGlRenderer("angle");
