import { makeAutomationReel } from "./AutomationReel";
import { NE } from "./timeline";
import { EN } from "./timeline-en";

// Zoteva AI Post #6: AI Automation Engineer, in Nepali and English.
export const AutomationReelNE = makeAutomationReel(NE);
export const AutomationReelEN = makeAutomationReel(EN);
export const ZOTEVA_AUTOMATION_NE_FRAMES = NE.durationFrames;
export const ZOTEVA_AUTOMATION_EN_FRAMES = EN.durationFrames;
