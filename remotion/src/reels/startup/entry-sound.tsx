// The reel's sound alone (no pictures), so a sound fix renders in seconds:
// ENTRY=src/reels/startup/entry-sound.tsx node scripts/tools/render-parts.mjs StartupSound <dir> audio 1
import React from "react";
import { Composition, registerRoot, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { NARRATION } from "./StartupReel";
import { Sound } from "./Sound";
import { reelDuration } from "./timing";

const StartupSound: React.FC = () => <><Audio src={staticFile(NARRATION)} /><Sound /></>;
registerRoot(() => <Composition id="StartupSound" component={StartupSound} durationInFrames={reelDuration()} fps={30} width={320} height={180} />);
