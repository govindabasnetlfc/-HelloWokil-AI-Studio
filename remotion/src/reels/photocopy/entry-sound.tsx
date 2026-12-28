// The reel's sound alone (no pictures), so a sound fix renders in seconds:
// ENTRY=src/reels/photocopy/entry-sound.tsx node scripts/tools/render-parts.mjs PhotocopySound <dir> audio 1
import React from "react";
import { Composition, registerRoot, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { NARRATION } from "./PhotocopyReel";
import { Sound } from "./Sound";
import { S } from "./timing";

const PhotocopySound: React.FC = () => <><Audio src={staticFile(NARRATION)} /><Sound /></>;
registerRoot(() => <Composition id="PhotocopySound" component={PhotocopySound} durationInFrames={S.fin} fps={30} width={320} height={180} />);
