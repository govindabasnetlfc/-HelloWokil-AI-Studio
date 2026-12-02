import { makeMultimodalReel } from "./MultimodalReel";
import { NE } from "./timeline";
import { EN } from "./timeline-en";

// The two language versions of Zoteva AI Post #5.
export const MultimodalReelNE = makeMultimodalReel(NE);
export const MultimodalReelEN = makeMultimodalReel(EN);
export const ZOTEVA_NE_FRAMES = NE.durationFrames;
export const ZOTEVA_EN_FRAMES = EN.durationFrames;
